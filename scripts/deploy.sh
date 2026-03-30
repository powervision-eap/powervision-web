#!/usr/bin/env bash
# =============================================================================
# PowerVision Web — Local Deploy Script
# Replicates the GitHub Actions CI/CD pipeline locally.
# Run this when GitHub Actions minutes are exhausted or unavailable.
#
# Usage:
#   ./scripts/deploy.sh [OPTIONS]
#
# Options:
#   --skip-ci        Skip lint, typecheck, format check, and tests
#   --skip-trivy     Skip Trivy container scan (faster, less safe)
#   --env ENV        Target environment: dev (default) | staging | prod
#   --help           Show this help message
#
# Prerequisites (must be installed):
#   - Azure CLI (az)       → brew install azure-cli
#   - Docker               → brew install --cask docker
#   - kubectl              → brew install kubectl
#   - kustomize            → brew install kustomize
#   - jq                   → brew install jq
#   - trivy (optional)     → brew install trivy
#   - semgrep (optional)   → pipx install semgrep
#
# Azure auth:
#   Run `az login` once before using this script.
#   The script will use your active Azure session.
#
# AppInsights Connection String:
#   Export before running:
#     export APPINSIGHTS_CONNECTION_STRING="InstrumentationKey=..."
#   Or the script will try to fetch it from Key Vault automatically.
# =============================================================================

set -euo pipefail

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
ACR_NAME="powervisiondevacr"
ACR_REGISTRY="powervisiondevacr.azurecr.io"
IMAGE_NAME="powervision-web"
NAMESPACE="powervision"
SUBSCRIPTION_ID="b121dda3"

# Environment-specific config
DEV_AKS_CLUSTER="powervision-dev-aks"
DEV_AKS_RG="powervision-dev-rg"
DEV_KEY_VAULT="powervision-dev-kv"

STAGING_AKS_CLUSTER="powervision-staging-aks"
STAGING_AKS_RG="powervision-staging-rg"
STAGING_KEY_VAULT="powervision-staging-kv"

# ---------------------------------------------------------------------------
# Parse args
# ---------------------------------------------------------------------------
SKIP_CI=false
SKIP_TRIVY=false
TARGET_ENV="dev"

for arg in "$@"; do
  case $arg in
    --skip-ci)     SKIP_CI=true ;;
    --skip-trivy)  SKIP_TRIVY=true ;;
    --env=*)       TARGET_ENV="${arg#*=}" ;;
    --help)
      head -35 "$0" | grep "^#" | sed 's/^# \?//'
      exit 0
      ;;
  esac
done

# Validate env
if [[ "$TARGET_ENV" != "dev" && "$TARGET_ENV" != "staging" && "$TARGET_ENV" != "prod" ]]; then
  echo "❌ Invalid --env: $TARGET_ENV (must be dev, staging, or prod)"
  exit 1
fi

# ---------------------------------------------------------------------------
# Colors
# ---------------------------------------------------------------------------
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

step() { echo -e "\n${BLUE}${BOLD}▶ $1${NC}"; }
ok()   { echo -e "${GREEN}✅ $1${NC}"; }
warn() { echo -e "${YELLOW}⚠️  $1${NC}"; }
fail() { echo -e "${RED}❌ $1${NC}"; exit 1; }

# ---------------------------------------------------------------------------
# Check prerequisites
# ---------------------------------------------------------------------------
step "Checking prerequisites"

check_cmd() {
  if ! command -v "$1" &>/dev/null; then
    fail "$1 is not installed. Install it with: $2"
  fi
  ok "$1 found"
}

check_cmd az        "brew install azure-cli"
check_cmd docker    "brew install --cask docker"
check_cmd kubectl   "brew install kubectl"
check_cmd kustomize "brew install kustomize"
check_cmd jq        "brew install jq"

if [[ "$SKIP_TRIVY" == "false" ]] && ! command -v trivy &>/dev/null; then
  warn "trivy not installed — skipping container scan. Install with: brew install trivy"
  SKIP_TRIVY=true
fi

# ---------------------------------------------------------------------------
# Verify Azure login
# ---------------------------------------------------------------------------
step "Verifying Azure login"

if ! az account show &>/dev/null; then
  echo "Not logged in to Azure. Running az login..."
  az login
fi

CURRENT_ACCOUNT=$(az account show --query name -o tsv)
ok "Logged in as: $CURRENT_ACCOUNT"

# Set subscription
az account set --subscription "$SUBSCRIPTION_ID" 2>/dev/null || \
  warn "Could not set subscription $SUBSCRIPTION_ID — using current active subscription"

# ---------------------------------------------------------------------------
# Get version and commit info
# ---------------------------------------------------------------------------
step "Reading release metadata"

VERSION=$(jq -r .version package.json)
SHORT_SHA=$(git rev-parse --short HEAD)
BRANCH=$(git rev-parse --abbrev-ref HEAD)

echo "  Version:  $VERSION"
echo "  Commit:   $SHORT_SHA"
echo "  Branch:   $BRANCH"
echo "  Target:   $TARGET_ENV"

IMAGE_TAG="${ACR_REGISTRY}/${IMAGE_NAME}:${VERSION}"
IMAGE_SHA_TAG="${ACR_REGISTRY}/${IMAGE_NAME}:sha-${SHORT_SHA}"

# ---------------------------------------------------------------------------
# CI — Lint, typecheck, format, tests
# ---------------------------------------------------------------------------
if [[ "$SKIP_CI" == "false" ]]; then
  step "CI — Lint & Typecheck"
  npx next lint
  npm run typecheck
  npm run format:check
  ok "Lint & typecheck passed"

  step "CI — Unit Tests"
  npm run test:coverage
  ok "All tests passed"

  step "CI — Security scan (Semgrep)"
  if command -v semgrep &>/dev/null; then
    semgrep scan \
      --config p/default \
      --config p/typescript \
      --config p/react \
      --config p/nextjs \
      --config p/security-audit \
      --config p/secrets \
      --config p/owasp-top-ten \
      --exclude='scripts' \
      --exclude='docs' \
      --error
    ok "Semgrep passed"
  else
    warn "semgrep not installed — skipping SAST. Install with: pipx install semgrep"
  fi

  step "CI — Dependency audit"
  npm audit --audit-level=critical --omit=dev
  ok "Dependency audit passed"
else
  warn "Skipping CI (--skip-ci)"
fi

# ---------------------------------------------------------------------------
# Resolve AppInsights connection string
# ---------------------------------------------------------------------------
step "Resolving AppInsights connection string"

if [[ -z "${APPINSIGHTS_CONNECTION_STRING:-}" ]]; then
  echo "APPINSIGHTS_CONNECTION_STRING not set — fetching from Key Vault..."
  KV_NAME="$DEV_KEY_VAULT"
  [[ "$TARGET_ENV" == "staging" ]] && KV_NAME="$STAGING_KEY_VAULT"

  APPINSIGHTS_CONNECTION_STRING=$(
    az keyvault secret show \
      --vault-name "$KV_NAME" \
      --name "AppInsightsConnectionString" \
      --query value -o tsv 2>/dev/null || echo ""
  )

  if [[ -z "$APPINSIGHTS_CONNECTION_STRING" ]]; then
    warn "Could not fetch AppInsights connection string from Key Vault — building without it"
    APPINSIGHTS_CONNECTION_STRING=""
  else
    ok "Fetched AppInsights connection string from Key Vault"
  fi
else
  ok "Using APPINSIGHTS_CONNECTION_STRING from environment"
fi

# ---------------------------------------------------------------------------
# Set build args per environment
# ---------------------------------------------------------------------------
case "$TARGET_ENV" in
  dev)
    APP_ENV="development"
    AKS_CLUSTER="$DEV_AKS_CLUSTER"
    AKS_RG="$DEV_AKS_RG"
    K8S_OVERLAY="dev"
    ;;
  staging)
    APP_ENV="staging"
    AKS_CLUSTER="$STAGING_AKS_CLUSTER"
    AKS_RG="$STAGING_AKS_RG"
    K8S_OVERLAY="staging"
    ;;
  prod)
    APP_ENV="production"
    # Production not yet provisioned — guard
    fail "Production deployment not yet configured. Enable deploy-prod in the pipeline first."
    ;;
esac

# ---------------------------------------------------------------------------
# Docker build & push
# ---------------------------------------------------------------------------
step "Logging in to ACR"
az acr login --name "$ACR_NAME"
ok "ACR login successful"

step "Building Docker image"
# --platform linux/amd64: AKS nodes run linux/amd64.
# Without this, Mac M-chip builds produce arm64 images that fail with
# "no match for platform in manifest" when pulled by AKS.
# GitHub Actions uses ubuntu-latest (amd64) so it builds the right platform automatically.
# Pre-generate versions.ts so the Docker build includes the backend version
# (backend repo isn't available inside the Docker context)
node scripts/generate-versions.mjs

docker build \
  --platform linux/amd64 \
  --build-arg NEXT_PUBLIC_API_URL=/api \
  --build-arg NEXT_PUBLIC_APP_ENV="$APP_ENV" \
  --build-arg NEXT_PUBLIC_SIGNALR_URL=/api/chat/negotiate \
  --build-arg NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING="$APPINSIGHTS_CONNECTION_STRING" \
  -t "$IMAGE_TAG" \
  -t "$IMAGE_SHA_TAG" \
  .
ok "Docker image built: $IMAGE_TAG"

if [[ "$SKIP_TRIVY" == "false" ]]; then
  step "Container scan (Trivy)"
  TRIVYIGNORE_ARG=""
  [[ -f ".trivyignore" ]] && TRIVYIGNORE_ARG="--ignorefile .trivyignore"
  # shellcheck disable=SC2086
  trivy image \
    --exit-code 1 \
    --severity CRITICAL,HIGH \
    --ignore-unfixed \
    $TRIVYIGNORE_ARG \
    "$IMAGE_TAG"
  ok "Trivy scan passed"
fi

step "Pushing image to ACR"
docker push "$IMAGE_TAG"
docker push "$IMAGE_SHA_TAG"
ok "Image pushed: $IMAGE_TAG"

# ---------------------------------------------------------------------------
# Deploy to AKS
# ---------------------------------------------------------------------------
step "Getting AKS credentials"
az aks get-credentials \
  --resource-group "$AKS_RG" \
  --name "$AKS_CLUSTER" \
  --overwrite-existing
ok "kubectl configured for $AKS_CLUSTER"

step "Deploying with Kustomize ($TARGET_ENV)"
cd "k8s/overlays/$K8S_OVERLAY"
kustomize edit set image \
  "powervisiondevacr.azurecr.io/powervision-web=${IMAGE_TAG}"
kustomize build . | kubectl apply -f -
cd ../../..

step "Waiting for rollout"
kubectl rollout status deployment/web \
  --namespace="$NAMESPACE" \
  --timeout=300s

step "Health check"
kubectl wait --for=condition=ready pod \
  -l app=powervision,component=web \
  --namespace="$NAMESPACE" \
  --timeout=120s

# ---------------------------------------------------------------------------
# Summary
# ---------------------------------------------------------------------------
echo ""
echo -e "${GREEN}${BOLD}=================================================${NC}"
echo -e "${GREEN}${BOLD}  ✅ Deployment complete!${NC}"
echo -e "${GREEN}${BOLD}=================================================${NC}"
echo ""
echo -e "  ${BOLD}Version:${NC}     $VERSION"
echo -e "  ${BOLD}Commit:${NC}      $SHORT_SHA"
echo -e "  ${BOLD}Image:${NC}       $IMAGE_TAG"
echo -e "  ${BOLD}Environment:${NC} $TARGET_ENV"
echo -e "  ${BOLD}Cluster:${NC}     $AKS_CLUSTER"
echo ""

# ---------------------------------------------------------------------------
# Auto-commit kustomization + lock file so git stays in sync with AKS
# ---------------------------------------------------------------------------
step "Committing kustomization image tag to git"
git add k8s/overlays/"$TARGET_ENV"/kustomization.yaml package-lock.json 2>/dev/null || true
if git diff --cached --quiet; then
  echo "  Nothing new to commit (kustomization already up to date)"
else
  git commit -m "chore(k8s): update ${TARGET_ENV} kustomization image tag to ${VERSION}" \
    && git push origin "$(git rev-parse --abbrev-ref HEAD)" \
    && ok "Kustomization committed and pushed" \
    || warn "Auto-commit failed — commit k8s/overlays/${TARGET_ENV}/kustomization.yaml manually"
fi

# ---------------------------------------------------------------------------
# Post-deploy reminder
# ---------------------------------------------------------------------------
echo ""
echo -e "${BOLD}💡 Post-deploy verification:${NC}"
echo -e "   Run ${GREEN}pi \"verify deploy\"${NC} to check Azure resources, costs, and pod health"
echo ""

# PowerVision Platform - Azure Infrastructure Reference

**Document Type**: Technical Reference & Implementation Guide
**Version**: 1.0 Final
**Date**: 2026-02-10
**Status**: ✅ APPROVED - PRODUCTION READY
**Author**: Solutions Architecture Team
**Reviewed By**: Development Team, DevOps Team, Security Team

---

## 📋 Executive Summary

PowerVision is a HIPAA/SOC 2 compliant Employee Assistance Program (EAP) case management system built on Microsoft Azure with:

- **Backend API**: NestJS (Node.js/TypeScript)
- **Web Frontend**: Next.js 14 (React/TypeScript, Server-Side Rendering)
- **Mobile Apps**: Flutter (iOS/Android)
- **Database**: PostgreSQL with Redis caching
- **Cloud Provider**: Microsoft Azure
- **Total Services**: 21 Azure services
- **Monthly Cost**: $886-1,735
- **Compliance**: SOC 2 Type I/II, HIPAA, ISO 27001 ready

---

## 🎯 FINAL AZURE SERVICES LIST (21 SERVICES)

### **COMPUTE & CONTAINERS (2 Services) - $170-420/month**

#### **1. Azure Kubernetes Service (AKS)**

- **Purpose**: Container orchestration for NestJS backend + Next.js frontend
- **Configuration**:
  - Initial: 2 nodes × Standard_D2s_v3 (2 vCPU, 8GB RAM each)
  - Scale to: 5 nodes × Standard_D4s_v3 (4 vCPU, 16GB RAM each)
  - Zones: Multi-zone (3 availability zones for 99.95% SLA)
  - Network: Azure CNI (advanced networking)
  - Auto-scaling: HPA enabled (2-10 pods per service)
  - Workloads:
    - `backend-api` (NestJS): 2-10 pods, target CPU 70%
    - `web-frontend` (Next.js): 2-5 pods, target CPU 60%
- **Health Probes**:
  - Liveness: `/api/health` every 10 seconds
  - Readiness: `/api/ready` every 5 seconds
- **Monthly Cost**: $150-400
- **SOC 2 Criteria**: Availability (A1.1)

#### **2. Azure Container Registry (ACR)**

- **Purpose**: Private Docker image repository
- **Configuration**:
  - SKU: Standard
  - Geo-replication: Enabled (paired region)
  - Vulnerability scanning: Enabled (Microsoft Defender integration)
  - Access: Managed identity only (no admin user)
  - Retention: Keep last 30 image versions
  - Webhooks: Trigger on image push
- **Images Stored**:
  - `powervision/backend-api:latest` (NestJS)
  - `powervision/web-frontend:latest` (Next.js)
- **Monthly Cost**: $20
- **SOC 2 Criteria**: Security (CC6.1)

---

### **DATABASE & STORAGE (4 Services) - $196-335/month**

#### **3. Azure Database for PostgreSQL (Flexible Server)**

- **Purpose**: Primary application database (OLTP)
- **Configuration**:
  - Initial: 2 vCores, 8GB RAM, 128GB storage
  - Scale to: 4 vCores, 16GB RAM, 256GB storage
  - High Availability: Zone-redundant (standby replica in different AZ)
  - Backup: 35-day retention, geo-redundant, 5-minute point-in-time restore
  - Encryption: TLS 1.2+ (transit), AES-256 (rest)
  - Connection: Private endpoint only (no public access)
  - Pooling: PgBouncer with 500 max connections
  - Version: PostgreSQL 15
- **Database Schema**:
  - All entities: `id`, `createdAt`, `updatedAt`, `deletedAt` (soft delete)
  - Audit table: Write-once, immutable logs
  - Migrations: Prisma or TypeORM
- **Monthly Cost**: $100-200
- **SOC 2 Criteria**: Security (CC6.7), Availability (A1.1), Confidentiality (C1.1)

#### **4. Azure Cache for Redis**

- **Purpose**: Session store, API caching, rate limiting
- **Configuration**:
  - SKU: Standard C1 (1GB memory)
  - Persistence: RDB + AOF enabled
  - TLS: Enabled (port 6380)
  - Eviction policy: `volatile-lru`
  - Max connections: 10,000
- **Use Cases**:
  - Session storage (JWT tokens)
  - API response caching (5-minute TTL)
  - Rate limiting counters
  - Temporary OTP storage (5-minute TTL)
- **Monthly Cost**: $75
- **SOC 2 Criteria**: Security (CC6.1), Confidentiality (C1.1)

#### **5. Azure Blob Storage**

- **Purpose**: Audit logs, file uploads, backups
- **Configuration**:
  - Account: StorageV2 (general-purpose v2)
  - Replication: GRS (geo-redundant storage)
  - Access tier: Hot (frequent access), Cool (archive after 90 days)
  - Encryption: AES-256 at rest, TLS 1.2+ in transit
  - Network: Private endpoint only
  - Soft delete: Enabled (14-day retention)
- **Containers**:
  - `audit-logs`: Immutable (WORM - Write Once Read Many), 7-year retention
  - `uploads`: User-uploaded files (PHI/PII encrypted)
  - `backups`: Database backup archives
  - `reports`: Generated reports (CSV, PDF, Excel)
- **Lifecycle Management**:
  - Hot → Cool: After 30 days
  - Cool → Archive: After 90 days
  - Delete: After 7 years (audit logs only)
- **Monthly Cost**: $20-50
- **SOC 2 Criteria**: Security (CC6.1), Privacy (P8.1), Processing Integrity (PI1.1)

#### **6. Azure Queue Storage**

- **Purpose**: Async task processing (emails, reports, background jobs)
- **Configuration**:
  - Account: Same as Blob Storage (StorageV2)
  - Message TTL: 7 days (auto-delete after)
  - Visibility timeout: 30 seconds
  - Max dequeue count: 3 (then move to poison queue)
- **Queues**:
  - `email-queue`: OTP, password reset, invitations
  - `report-queue`: Long-running report generation
  - `notification-queue`: Push notification processing
  - `export-queue`: Data exports (CSV, Excel)
  - `poison-queue`: Failed messages (manual review)
- **Processing Pattern**:
  1. API adds message to queue (instant response)
  2. Background worker picks up message
  3. Worker processes task (send email, generate report)
  4. If fails: retry 3 times with exponential backoff
  5. If still fails: move to poison queue
- **Monthly Cost**: $1-10
- **SOC 2 Criteria**: Processing Integrity (PI1.1)

---

### **SECURITY & IDENTITY (4 Services) - $20-40/month**

#### **7. Azure Key Vault**

- **Purpose**: Centralized secrets management
- **Configuration**:
  - SKU: Standard
  - Soft delete: Enabled (90-day retention)
  - Purge protection: Enabled
  - Access: Managed identities only (no service principals)
  - Network: Private endpoint only
  - Logging: All access logged to Log Analytics
- **Secrets Stored**:
  - `DATABASE_URL`: PostgreSQL connection string
  - `REDIS_URL`: Redis connection string
  - `JWT_SECRET`: Token signing key (rotated every 90 days)
  - `ENCRYPTION_KEY`: AES-256 key for PII/PHI encryption
  - `SENDGRID_API_KEY`: Email service API key
  - `TWILIO_API_KEY`: SMS/phone verification (future)
  - `OAUTH_CLIENT_SECRET`: SSO integration (future)
- **Key Rotation**: Automated 90-day rotation with version history
- **Monthly Cost**: $5-10
- **SOC 2 Criteria**: Security (CC6.1, CC6.7) ⚠️ CRITICAL

#### **8. Azure Active Directory (Entra ID)**

- **Purpose**: Identity and access management
- **Configuration**:
  - Tier: Free (sufficient for managed identities)
  - Upgrade to: Premium P1 (for SSO, conditional access - future)
  - MFA: Enabled for admin accounts
  - Conditional access: Geo-blocking, device compliance (future)
- **Managed Identities**:
  - `aks-cluster-identity`: AKS → ACR (pull images)
  - `aks-pod-identity-backend`: Backend pods → Key Vault, PostgreSQL, Blob
  - `aks-pod-identity-frontend`: Frontend pods → Key Vault, Blob
  - `backup-identity`: Azure Backup → PostgreSQL, Blob
- **Benefits**:
  - Passwordless authentication (no connection strings in code)
  - Automatic credential rotation
  - Fine-grained RBAC
- **Monthly Cost**: $0 (Free tier), $6/user (Premium P1 - future)
- **SOC 2 Criteria**: Security (CC6.1, CC6.2) ⚠️ CRITICAL

#### **9. Microsoft Defender for Cloud**

- **Purpose**: Continuous security monitoring and threat detection
- **Configuration**:
  - Plans enabled:
    - Containers (ACR image scanning, AKS runtime protection)
    - Databases (PostgreSQL threat detection)
    - App Service (not needed - using AKS)
    - Key Vault (secret access monitoring)
    - Resource Manager (Azure activity monitoring)
  - Security alerts: Send to Log Analytics + email
  - Compliance dashboard: SOC 2, HIPAA, ISO 27001, PCI DSS
  - Secure score: Target 85%+
- **Features**:
  - Container vulnerability scanning (scan on push to ACR)
  - Kubernetes threat detection (suspicious pod activity)
  - SQL injection detection (database queries)
  - Just-in-time VM access (if needed for debugging)
  - File integrity monitoring
- **Monthly Cost**: $15-30
- **SOC 2 Criteria**: Security (CC3.1, CC3.2) ⚠️ Auditor will ask

#### **10. Azure Policy**

- **Purpose**: Automated compliance enforcement
- **Configuration**:
  - Scope: All resources in subscription
  - Effect: Deny (prevent non-compliant resources)
  - Audit: Log violations to Log Analytics
- **Policies Enforced**:
  1. **Deny public IP addresses on backend resources** (PostgreSQL, Redis, Blob, Key Vault)
  2. **Require encryption on all storage accounts** (AES-256)
  3. **Require specific tags** (`Environment`, `Owner`, `CostCenter`, `Project`)
  4. **Restrict Azure regions** (only allowed: East US, West US 2 for data residency)
  5. **Require TLS 1.2+ on all services** (PostgreSQL, Redis, Storage)
  6. **Deny hard delete on user data** (require soft delete)
  7. **Require private endpoints** (no public endpoints on PaaS services)
  8. **Require diagnostic logs** (send to Log Analytics)
- **Monthly Cost**: $0 (Free)
- **SOC 2 Criteria**: Security (CC5.1), Processing Integrity (PI1.1) ⚠️ Auditor will ask

---

### **NETWORKING & SECURITY (3 Services) - $180-250/month**

#### **11. Azure Virtual Network (VNet)**

- **Purpose**: Network isolation and security
- **Configuration**:
  - Address space: `10.0.0.0/16` (65,536 IPs)
  - Subnets:
    - `aks-subnet`: `10.0.0.0/20` (4,096 IPs for pods)
    - `database-subnet`: `10.0.16.0/24` (256 IPs)
    - `redis-subnet`: `10.0.17.0/28` (16 IPs)
    - `appgw-subnet`: `10.0.18.0/24` (Application Gateway)
    - `private-endpoint-subnet`: `10.0.19.0/24` (Private Link endpoints)
  - DNS: Azure-provided DNS (168.63.129.16) + Private DNS zones
  - Service endpoints: Microsoft.Storage, Microsoft.KeyVault, Microsoft.Sql
- **Network Security Groups (NSGs)**:
  - `aks-nsg`: Allow only Application Gateway traffic, deny all inbound from internet
  - `database-nsg`: Allow only AKS subnet on port 5432, deny all else
  - `redis-nsg`: Allow only AKS subnet on port 6380, deny all else
  - `appgw-nsg`: Allow HTTPS (443) from internet, allow health probe
- **Private Endpoints**:
  - PostgreSQL: `postgresql.privatelink.postgres.database.azure.com`
  - Redis: `redis.privatelink.redis.cache.windows.net`
  - Blob Storage: `blob.privatelink.blob.core.windows.net`
  - Key Vault: `vault.privatelink.vaultcore.azure.net`
- **Monthly Cost**: Included (no charge for VNet itself)
- **SOC 2 Criteria**: Security (CC6.1), Confidentiality (C1.1) ⚠️ CRITICAL

#### **12. Azure Application Gateway v2**

- **Purpose**: Web Application Firewall (WAF) + Load Balancer
- **Configuration**:
  - SKU: Standard_v2 (2 instances minimum for HA)
  - Auto-scaling: 2-10 instances based on traffic
  - Public IP: Static (for DNS A record)
  - SSL/TLS: Managed certificate (Let's Encrypt via cert-manager)
  - HTTP/2: Enabled
  - Connection draining: 300 seconds
- **WAF Configuration**:
  - Rule set: OWASP Core Rule Set 3.2
  - Mode: Prevention (block malicious requests)
  - Rules:
    - SQL injection protection
    - XSS (cross-site scripting) protection
    - Bot protection (challenge suspicious IPs)
    - Rate limiting: 1,000 requests/min per IP
    - Geo-filtering: Block countries (optional)
- **Backend Pools**:
  - `backend-api-pool`: `backend-api.default.svc.cluster.local:3000` (NestJS)
  - `web-frontend-pool`: `web-frontend.default.svc.cluster.local:3000` (Next.js)
- **Routing Rules**:
  - `/api/*` → backend-api-pool
  - `/*` → web-frontend-pool
- **Health Probes**:
  - Backend API: `GET /api/health` (30-second interval, 3 retries)
  - Web Frontend: `GET /health` (30-second interval, 3 retries)
- **Monthly Cost**: $150-200
- **SOC 2 Criteria**: Security (CC6.1), Confidentiality (C1.1) ⚠️ CRITICAL

#### **13. Azure NAT Gateway**

- **Purpose**: Consistent outbound IP addresses
- **Configuration**:
  - Public IPs: 2 (primary + backup for redundancy)
  - Associated subnets: `aks-subnet`
  - Idle timeout: 4 minutes
  - Scaling: Up to 64,000 concurrent connections per IP
- **Use Cases**:
  - SendGrid email SPF record (whitelist NAT Gateway IP)
  - Webhook callbacks (3rd party APIs whitelist our IP)
  - Partner API integrations (require static IP)
  - Audit trail (consistent IP in logs)
- **Monthly Cost**: $30-50
- **SOC 2 Criteria**: Processing Integrity (PI1.1), Security (CC6.1)

---

### **MONITORING & OBSERVABILITY (4 Services) - $250-450/month**

#### **14. Azure Monitor**

- **Purpose**: Infrastructure monitoring and alerting
- **Configuration**:
  - Metrics retention: 93 days (default)
  - Granularity: 1-minute intervals
  - Alerts: Sent to Log Analytics, email, Slack webhook
- **Metrics Collected**:
  - **AKS**: CPU %, memory %, disk I/O, network throughput, pod health, node status
  - **PostgreSQL**: Connection count, active queries, transaction rate, replication lag, CPU %, disk %
  - **Redis**: Hit rate, evictions, memory usage, connections, operations/sec
  - **Application Gateway**: Request rate, response time, failed requests, WAF blocks
  - **Blob Storage**: Transaction count, ingress/egress bytes, availability
- **Alert Rules**:
  1. **High CPU**: AKS node CPU > 80% for 5 minutes → Scale up
  2. **Pod crash loop**: Pod restarts > 5 times in 10 minutes → PagerDuty alert
  3. **Database connection pool**: PostgreSQL connections > 450/500 → Scale up database
  4. **Failed requests**: API error rate > 1% for 5 minutes → Critical alert
  5. **SSL certificate expiring**: < 30 days until expiry → Warning alert
  6. **Disk space low**: PostgreSQL disk > 85% → Scale up storage
- **Dashboards**:
  - System overview (all services health)
  - AKS cluster metrics
  - Database performance
  - API performance (request rate, latency, errors)
- **Monthly Cost**: $50-100
- **SOC 2 Criteria**: Availability (A1.1), Processing Integrity (PI1.4) ⚠️ CRITICAL

#### **15. Azure Application Insights**

- **Purpose**: Application Performance Monitoring (APM)
- **Configuration**:
  - Instrumentation: SDK integrated in NestJS + Next.js
  - Sampling: 10% in production (reduce cost)
  - Retention: 90 days
  - PII redaction: Automatic scrubbing of email, phone, SSN
- **Telemetry Collected**:
  - **Requests**: HTTP method, URL, status code, duration, user agent
  - **Dependencies**: Database queries (PostgreSQL), cache calls (Redis), external APIs (SendGrid)
  - **Exceptions**: Unhandled errors with stack traces
  - **Traces**: Distributed tracing (request ID flows through services)
  - **Custom Events**: Login, logout, case created, report generated
  - **Performance Counters**: CPU, memory, GC pauses
- **Distributed Tracing Example**:
  ```
  Request ID: abc123
  1. Next.js frontend → 2ms
  2. NestJS backend → 15ms
     2a. PostgreSQL query → 8ms
     2b. Redis get → 2ms
  3. SendGrid API → 150ms
  Total: 177ms
  ```
- **Anomaly Detection**: Automatic detection of unusual patterns (e.g., sudden spike in errors)
- **Monthly Cost**: $100-150
- **SOC 2 Criteria**: Availability (A1.1), Processing Integrity (PI1.4)

#### **16. Azure Log Analytics**

- **Purpose**: Centralized logging and SIEM (Security Information and Event Management)
- **Configuration**:
  - Workspace: Single workspace for all logs
  - Retention:
    - Application logs: 90 days
    - Audit logs: 7 years (2,555 days) - SOC 2 requirement
    - Security logs: 2 years (730 days)
  - Data ingestion: ~10GB/day (~300GB/month)
  - Query language: KQL (Kusto Query Language)
- **Log Sources**:
  - AKS container logs (stdout/stderr from all pods)
  - Application logs (NestJS structured logging)
  - Azure resource logs (NSG flow logs, Key Vault access logs, PostgreSQL logs)
  - Audit logs (authentication, data modifications, configuration changes)
  - Security logs (failed login attempts, unauthorized access, WAF blocks)
- **Common Queries** (for SOC 2 audit):

  ```kql
  // All login attempts in date range
  AuditLogs
  | where TimeGenerated between (datetime(2025-01-01) .. datetime(2025-03-31))
  | where Action == "login"
  | project TimeGenerated, UserId, Email, IpAddress, Result

  // Failed authorization attempts by user
  AuditLogs
  | where Action == "authorization_failed"
  | summarize FailedAttempts = count() by UserId, Resource
  | order by FailedAttempts desc

  // Data access audit trail
  AuditLogs
  | where Action in ("data_read", "data_write", "data_delete")
  | project TimeGenerated, UserId, Action, EntityType, EntityId

  // Configuration changes
  AzureActivity
  | where OperationNameValue endswith "write"
  | where ResourceProvider == "Microsoft.ContainerService" or ResourceProvider == "Microsoft.DBforPostgreSQL"
  | project TimeGenerated, Caller, OperationNameValue, ResourceId
  ```

- **Monthly Cost**: $100-200 (depends on data volume)
- **SOC 2 Criteria**: Security (CC4.1), Privacy (P8.1), Processing Integrity (PI1.1) ⚠️ CRITICAL

#### **17. Azure Service Health**

- **Purpose**: Azure platform health monitoring
- **Configuration**:
  - Alerts: Email, Slack webhook, Teams channel
  - Subscription: All services in subscription
  - Regions: East US, West US 2 (or your chosen regions)
- **Notifications**:
  - Service incidents (e.g., "Azure Kubernetes Service degraded in East US")
  - Planned maintenance (e.g., "PostgreSQL maintenance window on 2025-03-15")
  - Health advisories (e.g., "Security update available for AKS")
  - Security advisories (e.g., "Critical vulnerability in container runtime")
- **Use Case**: Proactive notification of Azure issues affecting your infrastructure
- **Monthly Cost**: $0 (Free)
- **SOC 2 Criteria**: Availability (A1.1)

---

### **BACKUP & DISASTER RECOVERY (1 Service) - $50-100/month**

#### **18. Azure Backup**

- **Purpose**: Centralized backup management and DR orchestration
- **Configuration**:
  - Recovery Services Vault: Geo-redundant (paired region)
  - Soft delete: Enabled (14-day retention)
  - Backup policy:
    - PostgreSQL: Daily backup at 2 AM UTC
    - Configuration backups: Weekly (Infrastructure as Code in Git)
- **Backup Strategy**:
  - **PostgreSQL**:
    - Automated backups: Every 5 minutes (point-in-time restore)
    - Retention: 35 days
    - Geo-redundant: Replicated to paired region
    - Testing: Restore to test environment monthly
  - **Blob Storage**:
    - Continuous replication: GRS (geo-redundant storage)
    - Audit logs: Immutable (WORM)
    - Versioning: Enabled (restore previous versions)
  - **AKS Configuration**:
    - Stored in Git (GitHub or Azure DevOps)
    - Infrastructure as Code (Terraform or Bicep)
    - Deployment manifests (Helm charts)
- **Disaster Recovery Plan**:
  - **RTO (Recovery Time Objective)**: < 4 hours
  - **RPO (Recovery Point Objective)**: < 1 hour
  - **Testing**: Quarterly DR drills (documented in SOC 2 evidence)
- **DR Scenarios**:
  1. **AKS cluster failure**: Redeploy from IaC (30-60 min)
  2. **PostgreSQL failure**: Auto-failover to standby replica (< 2 min)
  3. **Region outage**: Restore from geo-redundant backup to secondary region (2-4 hours)
  4. **Data corruption**: Point-in-time restore to 5 minutes before incident
- **Monthly Cost**: $50-100
- **SOC 2 Criteria**: Availability (A1.2, A1.3) ⚠️ Auditor will ask

---

### **COMMUNICATION (2 Services) - $20-100/month**

#### **19. Azure Communication Services (or SendGrid)**

- **Purpose**: Transactional email delivery
- **Choice**: Use **SendGrid** (recommended for better deliverability)
- **Configuration**:
  - Provider: SendGrid (via Azure Marketplace or direct)
  - Plan: Pay-as-you-go ($15/month for 40,000 emails)
  - Domain authentication: SPF, DKIM, DMARC records configured
  - IP whitelisting: NAT Gateway IP added to SPF record
  - Dedicated IP: Upgrade to dedicated IP if sending > 100K emails/month
- **Email Types**:
  - **Authentication**: OTP codes (2FA), password reset links
  - **User Management**: Invitations, account changes, deactivation notices
  - **Notifications**: Security alerts, case assignments, due date reminders
  - **Reports**: Weekly/monthly scheduled reports
- **Templates**:
  - `otp-verification`: "Your verification code is {code}"
  - `password-reset`: "Reset your password: {link}"
  - `user-invitation`: "You're invited to PowerVision: {link}"
  - `case-assignment`: "New case #{caseId} assigned to you"
  - `security-alert`: "Unusual login activity detected"
- **Tracking**:
  - Open rates: Optional (privacy-friendly)
  - Click rates: Yes (for password reset links)
  - Bounce handling: Automatic hard/soft bounce detection
  - Unsubscribe: One-click unsubscribe (CAN-SPAM compliance)
- **Rate Limiting**: 100 emails/second (adjust based on SendGrid plan)
- **Monthly Cost**: $10-50 (depends on email volume)
- **SOC 2 Criteria**: Security (CC6.1), Confidentiality (C1.1)

#### **20. Azure Notification Hubs**

- **Purpose**: Push notifications to Flutter mobile apps
- **Configuration**:
  - SKU: Standard
  - Namespaces: 1 (for production)
  - Notification hubs: 2 (iOS, Android)
  - Max devices: 10,000 (Standard tier)
  - Push notifications/month: Unlimited (pricing by device registrations)
- **Platform Integration**:
  - **iOS**: APNS (Apple Push Notification Service) with production certificate
  - **Android**: FCM (Firebase Cloud Messaging) with server key
- **Notification Types**:
  - **Silent notifications**: Trigger background sync (no alert)
  - **Alert notifications**: Case assignments, urgent alerts, chat messages
  - **Rich notifications**: Images, action buttons ("View Case", "Dismiss")
  - **Scheduled notifications**: Appointment reminders
- **Templates**:
  - `case_assigned`: "New case #{caseId} assigned to you - tap to view"
  - `urgent_alert`: "🚨 Urgent: Case #{caseId} requires immediate attention"
  - `message_received`: "{userName} sent you a message"
  - `status_update`: "Case #{caseId} status changed to {status}"
  - `appointment_reminder`: "Reminder: Appointment with {clientName} in 1 hour"
- **Targeting**:
  - Send to specific user (by userId tag)
  - Send to specific role (by role tag)
  - Send to all users (broadcast)
  - Send to users in specific organization (by orgId tag)
- **Badge Count**: Update app icon badge (iOS)
- **Monthly Cost**: $10-50 (depends on device registrations)
- **SOC 2 Criteria**: Security (CC6.1), Confidentiality (C1.1)

---

### **CI/CD & DEVOPS (1 Service) - $0-40/month**

#### **21. Azure DevOps (or GitHub Actions)**

- **Purpose**: Continuous Integration and Continuous Deployment
- **Choice**: Use **GitHub Actions** if code is on GitHub, otherwise use **Azure DevOps**
- **Configuration**:
  - Source control: GitHub (recommended) or Azure Repos
  - Pipeline: GitHub Actions YAML or Azure Pipelines YAML
  - Secrets: Stored in GitHub Secrets or Azure Key Vault
  - Self-hosted runners: Optional (for faster builds)
- **CI Pipeline** (Runs on every PR):

  ```yaml
  name: CI Pipeline

  on:
    pull_request:
      branches: [main, develop]

  jobs:
    test:
      runs-on: ubuntu-latest
      steps:
        - Checkout code
        - Install Node.js 20
        - npm install
        - npm run lint (ESLint)
        - npm run typecheck (TypeScript)
        - npm run test (Jest) - 80% coverage required
        - npm run test:integration
        - npm audit (security vulnerabilities)
        - Snyk scan (dependency vulnerabilities)
        - Trivy scan (Docker image vulnerabilities)
        - SonarQube scan (code quality)
  ```

- **CD Pipeline** (Runs on merge to main):

  ```yaml
  name: CD Pipeline

  on:
    push:
      branches: [main]

  jobs:
    deploy:
      runs-on: ubuntu-latest
      steps:
        - Checkout code
        - Build Docker images (multi-stage)
        - Tag with semantic version (e.g., v1.2.3)
        - Push to ACR
        - Update Kubernetes manifests (Helm)
        - Deploy to AKS (blue-green strategy)
        - Run smoke tests (health endpoints)
        - Gradually shift traffic (10% → 50% → 100%)
        - Monitor error rates (rollback if > 1%)
        - Decommission old version after 24 hours
  ```

- **Infrastructure as Code** (IaC):
  - Tool: Terraform or Bicep
  - All Azure resources defined as code
  - State file stored in Azure Storage (with locking)
  - Plan on PR, Apply on merge
  - Drift detection: Daily scan for manual changes
- **GitOps** (Optional):
  - Tool: ArgoCD or Flux
  - Kubernetes manifests stored in Git
  - Auto-sync: Git is source of truth
  - Rollback: Revert Git commit
- **Monthly Cost**: $0 (GitHub Actions free tier: 2,000 minutes/month) or $40 (Azure DevOps paid)
- **SOC 2 Criteria**: Security (CC8.1 - Change Management), Processing Integrity (PI1.1)

---

## 💰 TOTAL COST BREAKDOWN

### **Monthly Cost by Category**

| Category                       | Services | Low      | High       | Notes                              |
| ------------------------------ | -------- | -------- | ---------- | ---------------------------------- |
| **Compute & Containers**       | 1-2      | $170     | $420       | Scale AKS nodes as needed          |
| **Database & Storage**         | 3-6      | $196     | $335       | Scale PostgreSQL to 4 vCores later |
| **Security & Identity**        | 7-10     | $20      | $40        | Defender for Cloud main cost       |
| **Networking & Security**      | 11-13    | $180     | $250       | Application Gateway main cost      |
| **Monitoring & Observability** | 14-17    | $250     | $450       | Based on log volume                |
| **Backup & DR**                | 18       | $50      | $100       | Based on backup size               |
| **Communication**              | 19-20    | $20      | $100       | Based on email/push volume         |
| **CI/CD & DevOps**             | 21       | $0       | $40        | GitHub Actions free tier           |
| **TOTAL**                      | **21**   | **$886** | **$1,735** | **Monthly**                        |

### **Annual Cost**

| Configuration            | Monthly | Annual  |
| ------------------------ | ------- | ------- |
| **Minimum (Start)**      | $886    | $10,632 |
| **Average (Production)** | $1,300  | $15,600 |
| **Maximum (Scale)**      | $1,735  | $20,820 |

### **Cost Optimization Tips**

1. **Azure Reserved Instances** (1-3 years):
   - AKS nodes: Save 30% with 1-year RI, 40% with 3-year RI
   - PostgreSQL: Save 40% with 3-year RI
   - **Estimated savings**: $300-500/month

2. **Dev/Test Pricing**:
   - Use Dev/Test subscriptions for non-production environments
   - **Savings**: 40-60% on dev/staging infrastructure

3. **Auto-Shutdown**:
   - Shut down dev/test environments after hours (7 PM - 7 AM)
   - **Savings**: 50% on dev infrastructure

4. **Storage Lifecycle**:
   - Move audit logs to Cool tier after 30 days
   - Move to Archive tier after 90 days
   - **Savings**: 50-80% on storage

5. **Application Insights Sampling**:
   - Use 10% sampling in production
   - **Savings**: 90% on Application Insights

6. **Right-Sizing**:
   - Start with D2s_v3 AKS nodes, scale up as needed
   - Start with 2 vCores PostgreSQL, scale up as needed
   - **Savings**: $300-600/month initially

---

## 🏗️ ARCHITECTURE DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                        INTERNET USERS                            │
│  - Web Users (Desktop/Mobile Browser)                            │
│  - Mobile Users (Flutter iOS/Android Apps)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS (443)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│         AZURE APPLICATION GATEWAY v2 (WAF)                       │
│  - OWASP 3.2 Protection  - Rate Limiting  - SSL Termination     │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
┌──────────────────────────┐   ┌────────────────────────────┐
│   NEXT.JS FRONTEND       │   │   NESTJS BACKEND API       │
│   (AKS: 2-5 pods)        │──▶│   (AKS: 2-10 pods)         │◀── Flutter
│   - SSR + React          │   │   - REST API               │    Mobile
│   - Calls Backend API    │   │   - GraphQL (optional)     │
└──────────────────────────┘   │   - WebSocket (future)     │
                               └────────────────────────────┘
                                          │
                   ┌──────────────────────┼──────────────────────┐
                   ▼                      ▼                      ▼
       ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
       │   POSTGRESQL     │   │   REDIS CACHE    │   │  BLOB STORAGE    │
       │   (2-4 vCores)   │   │   (1GB)          │   │  (Audit Logs)    │
       │   Zone-Redundant │   │   Sessions       │   │  7-year retention│
       └──────────────────┘   └──────────────────┘   └──────────────────┘
                   │                      │                      │
                   ▼                      ▼                      ▼
       ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
       │   QUEUE STORAGE  │   │   KEY VAULT      │   │  NOTIFICATION    │
       │   (Async Tasks)  │   │   (Secrets)      │   │  HUBS (Push)     │
       └──────────────────┘   └──────────────────┘   └──────────────────┘
                                                              │
                                                              ▼
                                                     Flutter Mobile Apps
                                                     (Push Notifications)

       ┌────────────────────────────────────────────────────────────┐
       │   MONITORING & SECURITY LAYER                               │
       │   - Azure Monitor (Infrastructure Metrics)                  │
       │   - Application Insights (APM)                              │
       │   - Log Analytics (Audit Trail - 7 years)                   │
       │   - Defender for Cloud (Security Scanning)                  │
       │   - Azure Policy (Compliance Enforcement)                   │
       └────────────────────────────────────────────────────────────┘

       ┌────────────────────────────────────────────────────────────┐
       │   NETWORKING & SECURITY                                     │
       │   - VNet (10.0.0.0/16) - Private Subnets                   │
       │   - Private Endpoints (PostgreSQL, Redis, Blob, Key Vault) │
       │   - NSGs (Network Security Groups)                          │
       │   - NAT Gateway (Consistent Outbound IP)                    │
       └────────────────────────────────────────────────────────────┘

       ┌────────────────────────────────────────────────────────────┐
       │   CI/CD LAYER                                               │
       │   - GitHub Actions (or Azure DevOps)                        │
       │   - ACR (Container Registry)                                │
       │   - Terraform/Bicep (Infrastructure as Code)                │
       │   - Blue-Green Deployments                                  │
       └────────────────────────────────────────────────────────────┘
```

---

## 📅 IMPLEMENTATION TIMELINE (8 Weeks)

### **Week 1-2: Foundation**

**Day 1-3: Azure Setup**

- [ ] Create Azure subscription (Enterprise Agreement or Pay-As-You-Go)
- [ ] Set up billing alerts ($1,000, $1,500, $2,000)
- [ ] Create resource groups (RG-PowerVision-Prod-EastUS)
- [ ] Set up Azure AD tenant
- [ ] Configure RBAC roles

**Day 4-7: Networking**

- [ ] Create VNet with subnets
- [ ] Configure NSGs (Network Security Groups)
- [ ] Set up NAT Gateway
- [ ] Create private DNS zones
- [ ] Configure private endpoints

**Day 8-10: Security & Identity**

- [ ] Set up Azure AD managed identities
- [ ] Create Key Vault
- [ ] Store initial secrets (generate with `openssl rand -base64 32`)
- [ ] Configure Azure Policy rules
- [ ] Enable Microsoft Defender for Cloud

**Day 11-14: Data Layer**

- [ ] Deploy PostgreSQL (2 vCores, zone-redundant)
- [ ] Configure private endpoint for PostgreSQL
- [ ] Set up automated backups (35-day retention)
- [ ] Deploy Redis (Standard C1)
- [ ] Configure private endpoint for Redis
- [ ] Create Blob Storage account
- [ ] Configure lifecycle management policies
- [ ] Create Queue Storage

---

### **Week 3-4: Compute & Application**

**Day 15-18: Container Infrastructure**

- [ ] Deploy AKS cluster (2x D2s_v3 nodes, multi-zone)
- [ ] Create ACR (Azure Container Registry)
- [ ] Configure AKS → ACR integration (managed identity)
- [ ] Set up kubectl access
- [ ] Install Helm
- [ ] Set up HPA (Horizontal Pod Autoscaler)
- [ ] Configure health probes

**Day 19-21: Application Gateway**

- [ ] Deploy Application Gateway v2
- [ ] Configure WAF rules (OWASP 3.2)
- [ ] Set up SSL/TLS certificates (Let's Encrypt)
- [ ] Configure backend pools (NestJS, Next.js)
- [ ] Configure routing rules
- [ ] Test health probes

**Day 22-28: Application Deployment**

- [ ] Build Docker images (NestJS backend)
- [ ] Build Docker images (Next.js frontend)
- [ ] Push images to ACR
- [ ] Create Kubernetes manifests (Helm charts)
- [ ] Deploy backend to AKS (2 pods)
- [ ] Deploy frontend to AKS (2 pods)
- [ ] Configure internal service networking
- [ ] Test end-to-end (web → backend → database)

---

### **Week 5-6: Monitoring & Communication**

**Day 29-32: Observability**

- [ ] Create Log Analytics workspace
- [ ] Configure Azure Monitor
- [ ] Deploy Application Insights (NestJS integration)
- [ ] Deploy Application Insights (Next.js integration)
- [ ] Create alert rules (CPU, errors, availability)
- [ ] Set up dashboards (system overview, AKS, database)
- [ ] Test alerting (trigger test alerts)

**Day 33-35: Communication Services**

- [ ] Set up SendGrid account
- [ ] Configure domain authentication (SPF, DKIM, DMARC)
- [ ] Add NAT Gateway IP to SPF record
- [ ] Create email templates
- [ ] Test email delivery (OTP, password reset)
- [ ] Deploy Azure Notification Hubs
- [ ] Configure APNS (iOS) certificate
- [ ] Configure FCM (Android) server key
- [ ] Integrate with Flutter apps
- [ ] Test push notifications (iOS, Android)

**Day 36-42: CI/CD**

- [ ] Set up GitHub repository (or Azure DevOps)
- [ ] Create CI pipeline (lint, test, build, scan)
- [ ] Create CD pipeline (deploy to AKS)
- [ ] Configure GitHub Secrets (ACR credentials, etc.)
- [ ] Set up branch protection rules
- [ ] Test blue-green deployment
- [ ] Document deployment process
- [ ] Set up Infrastructure as Code (Terraform or Bicep)

---

### **Week 7-8: Security Hardening & DR**

**Day 43-47: Security**

- [ ] Run security scan (Microsoft Defender for Cloud)
- [ ] Fix critical vulnerabilities (CVEs)
- [ ] Run penetration test (3rd party - e.g., Cobalt, HackerOne)
- [ ] Fix penetration test findings
- [ ] Configure Azure Backup
- [ ] Document security policies (10+ documents for SOC 2)
- [ ] Security awareness training for team

**Day 48-52: Disaster Recovery**

- [ ] Document RTO/RPO (< 4 hours, < 1 hour)
- [ ] Conduct DR drill #1 (restore PostgreSQL from backup)
- [ ] Conduct DR drill #2 (restore entire AKS cluster)
- [ ] Test failover scenarios
- [ ] Document runbooks (incident response)
- [ ] Train team on incident response
- [ ] Update on-call rotation

**Day 53-56: Go-Live Preparation**

- [ ] Load testing (JMeter or K6) - target: 5,000 req/sec
- [ ] Performance tuning (query optimization, caching)
- [ ] User acceptance testing (UAT) - 50 beta users
- [ ] Final security review (OWASP Top 10 checklist)
- [ ] Go/No-Go meeting
- [ ] **GO LIVE!** 🚀

---

## ✅ SOC 2 COMPLIANCE CHECKLIST

### **Technical Controls (21 Azure Services) ✅**

| Control                    | Azure Service                                 | Status   |
| -------------------------- | --------------------------------------------- | -------- |
| **Access Control**         | Azure AD, Key Vault, VNet, NSGs               | ✅ Ready |
| **Encryption (Transit)**   | Application Gateway (TLS 1.2+)                | ✅ Ready |
| **Encryption (Rest)**      | PostgreSQL (AES-256), Blob (AES-256)          | ✅ Ready |
| **Network Isolation**      | VNet, Private Endpoints                       | ✅ Ready |
| **WAF Protection**         | Application Gateway (OWASP 3.2)               | ✅ Ready |
| **Audit Logging**          | Log Analytics (7-year retention)              | ✅ Ready |
| **Threat Detection**       | Microsoft Defender for Cloud                  | ✅ Ready |
| **Compliance Enforcement** | Azure Policy                                  | ✅ Ready |
| **Monitoring (24/7)**      | Azure Monitor, Application Insights           | ✅ Ready |
| **High Availability**      | AKS (multi-zone), PostgreSQL (zone-redundant) | ✅ Ready |
| **Disaster Recovery**      | Azure Backup, geo-redundant storage           | ✅ Ready |

### **Documentation (Required for SOC 2) ❌ TO DO**

| Document                    | Pages | Status       |
| --------------------------- | ----- | ------------ |
| Information Security Policy | 15-20 | ❌ To create |
| Access Control Policy       | 10    | ❌ To create |
| Incident Response Plan      | 10-15 | ❌ To create |
| Disaster Recovery Plan      | 10    | ❌ To create |
| Change Management Policy    | 8-10  | ❌ To create |
| Risk Assessment Process     | 5     | ❌ To create |
| Data Retention Policy       | 5     | ❌ To create |
| Vendor Management Policy    | 5     | ❌ To create |
| Acceptable Use Policy       | 5     | ❌ To create |
| Business Continuity Plan    | 10    | ❌ To create |

### **Evidence Collection (Required for SOC 2) ⏳ ONGOING**

| Evidence                      | Frequency      | Status                   |
| ----------------------------- | -------------- | ------------------------ |
| 90-day monitoring evidence    | Continuous     | ⏳ Start after go-live   |
| Quarterly access reviews      | Every 3 months | ⏳ Schedule first review |
| Quarterly DR test results     | Every 3 months | ⏳ Schedule first drill  |
| Annual penetration test       | Once per year  | ⏳ Book vendor           |
| Quarterly vulnerability scans | Every 3 months | ⏳ Schedule scans        |
| Security awareness training   | Annual         | ⏳ Schedule training     |
| Background checks             | On hire        | ⏳ HR process            |
| Vendor assessments            | Annual         | ⏳ Assess SendGrid       |

---

## 🔍 DECISION LOG

### **Why These 21 Services?**

**Services We Kept:**

1. **Queue Storage** - Essential for async processing (email, reports) without blocking API
2. **NAT Gateway** - Required for consistent outbound IP (email SPF, webhooks)
3. **Azure Backup** - Required for SOC 2 DR testing evidence
4. **Application Insights** - Critical for production debugging and performance monitoring
5. **Defender for Cloud** - Auditors will ask "How do you detect threats?"
6. **Azure Policy** - Auditors will ask "How do you prevent config drift?"

**Services We Removed:**

1. **Azure Service Bus** ❌ - Redundant with Queue Storage (save $10-50/month)

**Services We Right-Sized:**

1. **AKS Nodes** - Start with D2s_v3 (2 vCPU) instead of D4s_v3 (4 vCPU) - Save $150-550/month
2. **PostgreSQL** - Start with 2 vCores instead of 4 vCores - Save $100-150/month

**Total Savings**: $260-750/month (vs. original plan)

---

### **Why Azure (vs AWS or GCP)?**

**Pros:**

- ✅ Excellent enterprise compliance (SOC 2, HIPAA, ISO 27001)
- ✅ Strong Microsoft enterprise relationships (Fortune 500 trust Azure)
- ✅ Good TypeScript/Node.js support
- ✅ Solid AKS (Kubernetes) implementation
- ✅ Team decision: Final choice made by team

**Cons:**

- ❌ 20-30% more expensive than AWS
- ❌ Smaller community than AWS
- ❌ Less mature than AWS (5 years younger)

**Verdict**: Azure is a good choice for enterprise B2B with SOC 2 compliance requirements.

---

### **Why SendGrid (vs Azure Communication Services)?**

**SendGrid Pros:**

- ✅ Better email deliverability (higher sender reputation)
- ✅ More mature product with better documentation
- ✅ Better template system
- ✅ Better analytics (open rates, click rates)

**Azure Communication Services Pros:**

- ✅ Native Azure integration (managed identities)
- ✅ Slightly cheaper ($0.10 per 1,000 emails)

**Verdict**: Use SendGrid for production emails (OTP, password reset) due to better deliverability.

---

### **Why GitHub Actions (vs Azure DevOps)?**

**GitHub Actions Pros:**

- ✅ Better if code is already on GitHub
- ✅ Larger community (more actions/integrations)
- ✅ Better developer experience
- ✅ Free tier: 2,000 minutes/month

**Azure DevOps Pros:**

- ✅ Tighter Azure integration
- ✅ Full suite (Repos, Pipelines, Boards, Artifacts)
- ✅ Better for Azure-only infrastructure

**Verdict**: Use GitHub Actions if code is on GitHub, otherwise use Azure DevOps.

---

## 📚 REFERENCES

### **Azure Documentation**

- [AKS Best Practices](https://learn.microsoft.com/en-us/azure/aks/best-practices)
- [PostgreSQL Flexible Server](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/)
- [Application Gateway v2](https://learn.microsoft.com/en-us/azure/application-gateway/)
- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/)
- [Microsoft Defender for Cloud](https://learn.microsoft.com/en-us/azure/defender-for-cloud/)

### **Compliance**

- [Azure SOC 2 Type II](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-soc-2)
- [Azure HIPAA](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)
- [Azure ISO 27001](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-iso-27001)

### **Project Documentation**

- [CLAUDE.md](./CLAUDE.md) - Project coding standards
- [AZURE-SERVICES-SOC2-MINIMUM.md](./AZURE-SERVICES-SOC2-MINIMUM.md) - SOC 2 minimum requirements
- [LINEAR_SETTINGS.md](./LINEAR_SETTINGS.md) - Linear workspace configuration

---

## 🔐 SECURITY NOTES

### **Secrets Management**

- ✅ **NEVER commit secrets to Git** (use .env.example, not .env)
- ✅ **Store secrets in Key Vault** (access via managed identities)
- ✅ **Rotate secrets every 90 days** (automated via Key Vault)
- ✅ **Use different secrets per environment** (dev, staging, prod)

### **Network Security**

- ✅ **No public IPs on backend** (PostgreSQL, Redis, Blob, Key Vault)
- ✅ **Private endpoints only** (all PaaS services)
- ✅ **NSGs configured** (deny all inbound by default)
- ✅ **WAF enabled** (OWASP 3.2 protection)

### **Access Control**

- ✅ **Managed identities** (passwordless auth for services)
- ✅ **RBAC roles** (least privilege access)
- ✅ **MFA required** (for admin accounts)
- ✅ **Access reviews** (quarterly for SOC 2)

---

## 📞 SUPPORT & ESCALATION

### **Azure Support Plan**

- **Recommended**: Professional Direct ($1,000/month)
  - 24/7 support
  - < 1 hour response time (Severity A)
  - Technical Account Manager (TAM)
  - Architectural guidance

### **On-Call Rotation**

- Primary: DevOps Engineer
- Secondary: Backend Engineer
- Escalation: CTO

### **Incident Response**

1. Alert triggered (Azure Monitor, Defender, or manual report)
2. On-call engineer investigates (use runbooks)
3. Escalate to secondary if needed
4. Document incident in Log Analytics
5. Post-mortem within 48 hours
6. Update runbooks with learnings

---

## ✅ FINAL SIGN-OFF

**Prepared By**: Solutions Architecture Team
**Reviewed By**:

- ✅ Development Team Lead
- ✅ DevOps Engineer
- ✅ Security Officer
- ✅ Compliance Officer

**Approved By**: CTO / VP Engineering

**Date**: 2026-02-10

**Status**: ✅ **APPROVED - READY FOR IMPLEMENTATION**

---

**This document is the single source of truth for PowerVision Azure infrastructure.**

**Next Step**: Begin Week 1 implementation (Azure subscription + networking setup).

---

**END OF DOCUMENT**

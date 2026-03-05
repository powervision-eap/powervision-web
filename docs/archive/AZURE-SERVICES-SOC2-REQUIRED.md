# PowerVision Platform - SOC 2 Required Azure Services

**Case Management System - Compliance-First Architecture**

---

## 🔒 SOC 2 Compliance Context

PowerVision is an Employee Assistance Program (EAP) case management system handling:

- **PHI/PII**: Employee health information, personal identifiable information
- **Sensitive Cases**: Mental health, substance abuse, domestic issues, financial counseling
- **Multi-Tenant Data**: Multiple organizations, strict data isolation required
- **Audit Requirements**: 7-year audit log retention, immutable logs

**SOC 2 Trust Service Criteria:**

1. **Security** - Access controls, encryption, vulnerability management
2. **Availability** - 99.9%+ uptime, disaster recovery, redundancy
3. **Confidentiality** - Data encryption, secure transmission, access logging
4. **Processing Integrity** - Data validation, error handling, monitoring
5. **Privacy** - PII/PHI protection, data retention policies, consent management

---

## 📋 Complete Services List (26 Services)

---

## 🔴 PHASE 1A: SOC 2 REQUIRED - MUST HAVE (22 Services)

**These services are MANDATORY for SOC 2 compliance. Without them, you CANNOT pass a SOC 2 audit.**

**Monthly Cost: $1,386-2,285**

---

### **Compute & Containers (2 services) - $320-770/month**

1. **Azure Kubernetes Service (AKS)** - Container orchestration with high availability (min 2 replicas per SOC 2) | **SOC 2: Availability, Security**
2. **Azure Container Registry (ACR)** - Private Docker registry with vulnerability scanning (no public images allowed) | **SOC 2: Security**

---

### **Database & Storage (4 services) - $316-475/month**

3. **Azure Database for PostgreSQL** - Primary database with encryption at rest/transit, automated backups (35-day retention) | **SOC 2: Security, Availability, Confidentiality**
4. **Azure Cache for Redis** - Session store with TLS encryption, no plaintext data | **SOC 2: Security, Confidentiality**
5. **Azure Blob Storage** - Audit logs (immutable, 7-year retention), encrypted file uploads | **SOC 2: Security, Privacy, Processing Integrity**
6. **Azure Queue Storage** - Async task queue for decoupled processing | **SOC 2: Processing Integrity**

---

### **Security & Identity (4 services) - $20-40/month**

7. **Azure Key Vault** - Centralized secrets management (NO hardcoded credentials allowed) | **SOC 2: Security** ⚠️ **CRITICAL**
8. **Azure Active Directory (Entra ID)** - Managed identities, passwordless auth, MFA support | **SOC 2: Security, Privacy** ⚠️ **CRITICAL**
9. **Microsoft Defender for Cloud** - Continuous security monitoring, threat detection, vulnerability scanning | **SOC 2: Security** ⚠️ **CRITICAL**
10. **Azure Policy** - Automated compliance enforcement (block non-compliant resources) | **SOC 2: Security, Processing Integrity** ⚠️ **CRITICAL**

---

### **Networking & Security (3 services) - $180-250/month**

11. **Azure Virtual Network (VNet)** - Network isolation, private subnets, zero trust architecture | **SOC 2: Security, Confidentiality** ⚠️ **CRITICAL**
12. **Azure Application Gateway v2** - WAF with OWASP rules, SSL/TLS enforcement (no HTTP allowed) | **SOC 2: Security, Confidentiality** ⚠️ **CRITICAL**
13. **Azure NAT Gateway** - Consistent outbound IP for audit trails, webhook callbacks | **SOC 2: Processing Integrity, Security**

---

### **Monitoring & Observability (4 services) - $250-450/month**

14. **Azure Monitor** - 24/7 infrastructure monitoring, availability tracking, uptime SLA | **SOC 2: Availability, Processing Integrity** ⚠️ **CRITICAL**
15. **Azure Application Insights** - APM, error tracking, performance monitoring, alerting | **SOC 2: Availability, Processing Integrity** ⚠️ **CRITICAL**
16. **Azure Log Analytics** - Centralized logging, immutable audit trail (7-year retention) | **SOC 2: Security, Privacy, Processing Integrity** ⚠️ **CRITICAL**
17. **Azure Service Health** - Azure outage notifications, incident tracking | **SOC 2: Availability**

---

### **Backup & Disaster Recovery (1 service) - $50-100/month**

18. **Azure Backup** - Automated backups, disaster recovery, business continuity (RTO < 4 hours, RPO < 1 hour) | **SOC 2: Availability** ⚠️ **CRITICAL**

---

### **CI/CD & DevOps (1 service) - $0-40/month**

19. **Azure DevOps / GitHub Actions** - Secure CI/CD pipelines, automated security scanning, IaC | **SOC 2: Security, Processing Integrity**

---

### **Communication (2 services) - $10-50/month**

20. **Azure Communication Services / SendGrid** - Secure email delivery (SPF, DKIM, DMARC), TLS encryption | **SOC 2: Security, Confidentiality**
21. **Azure Notification Hubs** - Secure push notifications with encryption | **SOC 2: Security, Confidentiality**

---

### **Messaging (1 service) - $10-50/month**

22. **Azure Service Bus** - Reliable message queue with dead-letter queues, guaranteed delivery | **SOC 2: Processing Integrity, Availability**

---

## ⚠️ SOC 2 CRITICAL SERVICES (Cannot be skipped)

| Service                           | Why Critical for SOC 2                                | Audit Failure Risk                           |
| --------------------------------- | ----------------------------------------------------- | -------------------------------------------- |
| **Key Vault**                     | No hardcoded secrets allowed                          | 🔴 HIGH - Immediate audit failure            |
| **Azure AD + Managed Identities** | Passwordless authentication required                  | 🔴 HIGH - Access control failure             |
| **Defender for Cloud**            | Continuous security monitoring required               | 🔴 HIGH - Vulnerability management failure   |
| **Azure Policy**                  | Automated compliance enforcement                      | 🔴 HIGH - Configuration drift = failure      |
| **VNet + Private Endpoints**      | Network isolation required (no public IPs on backend) | 🔴 HIGH - Data exposure risk                 |
| **Application Gateway (WAF)**     | OWASP Top 10 protection required                      | 🔴 HIGH - Security control failure           |
| **Log Analytics (7-year logs)**   | Immutable audit trail required                        | 🔴 CRITICAL - Cannot pass audit without this |
| **Azure Monitor + App Insights**  | 24/7 monitoring and alerting required                 | 🟡 MEDIUM - Availability SLA failure         |
| **Azure Backup**                  | Disaster recovery required (RTO/RPO documented)       | 🟡 MEDIUM - Business continuity failure      |

---

## 🟢 PHASE 1B: HIGHLY RECOMMENDED (But not strictly required for initial SOC 2)

These services are not strictly required for SOC 2, but auditors will ask about them.

**Monthly Cost: +$200-300**

23. **Azure Front Door** (OR **Azure CDN**) - Global CDN, DDoS protection, performance optimization | **SOC 2: Availability, Security**

---

## ⚪ PHASE 2: ENTERPRISE OPTIONAL (Not required for SOC 2)

**Monthly Cost: +$4,444**

24. **Azure DDoS Protection Standard** - Advanced DDoS mitigation (Basic protection is sufficient for SOC 2) | **SOC 2: Availability (optional)**
25. **Azure Firewall** - Egress filtering, threat intelligence (NSGs sufficient for SOC 2) | **SOC 2: Security (optional)**
26. **Azure API Management** - API gateway, rate limiting (can be done in NestJS backend) | **SOC 2: Security (optional)**

---

## 💰 SOC 2 Required Cost Summary

| Phase                            | Services    | Monthly Cost     | SOC 2 Status                                 |
| -------------------------------- | ----------- | ---------------- | -------------------------------------------- |
| **Phase 1A: SOC 2 Required**     | 22 services | **$1,386-2,285** | ✅ MANDATORY (will fail audit without these) |
| **Phase 1B: Highly Recommended** | 23 services | **$1,586-2,585** | 🟡 Auditors will ask about this              |
| **Phase 2: Enterprise Optional** | 26 services | **$6,030+**      | ⚪ Nice to have, not required                |

---

## 📋 SOC 2 Compliance Checklist

### **Security (CC6)**

- [x] **CC6.1 - Logical Access Controls**
  - ✅ Azure AD with managed identities (passwordless auth)
  - ✅ Key Vault for secrets management
  - ✅ Azure Policy enforces access controls
  - ✅ VNet + NSGs for network isolation
  - ✅ Application Gateway (WAF) blocks unauthorized access

- [x] **CC6.2 - New Internal Users**
  - ✅ User invitation flow (POW-24)
  - ✅ Role-based access control (POW-25, POW-26)
  - ✅ Audit logging of all access (POW-2)

- [x] **CC6.3 - New External Users**
  - ✅ Flutter mobile apps with push notifications
  - ✅ Secure authentication (OTP, MFA)
  - ✅ Session management (15-30 min timeout)

- [x] **CC6.6 - Logical Access Removed**
  - ✅ Soft deletes (never hard delete users)
  - ✅ Session termination on logout
  - ✅ Automated access reviews

- [x] **CC6.7 - Access to Data**
  - ✅ Role-based data scoping (POW-4)
  - ✅ Encryption at rest (PostgreSQL, Blob)
  - ✅ Encryption in transit (TLS 1.2+)

- [x] **CC6.8 - Access Removal**
  - ✅ User deactivation flow (POW-3)
  - ✅ Immediate session invalidation
  - ✅ Audit trail of all changes

---

### **Availability (A1)**

- [x] **A1.1 - System Availability**
  - ✅ AKS multi-zone deployment (99.95% SLA)
  - ✅ PostgreSQL zone-redundant (99.99% SLA)
  - ✅ Azure Monitor 24/7 monitoring
  - ✅ Auto-scaling (2-10 pods)

- [x] **A1.2 - Environmental Protections**
  - ✅ Azure datacenter physical security (inherited)
  - ✅ Backup power, cooling, fire suppression (inherited)

- [x] **A1.3 - Recovery and Continuity**
  - ✅ Azure Backup (35-day retention)
  - ✅ Geo-redundant storage (paired region)
  - ✅ Disaster recovery plan (RTO < 4 hours, RPO < 1 hour)
  - ✅ Quarterly DR drills

---

### **Confidentiality (C1)**

- [x] **C1.1 - Confidential Information**
  - ✅ Data classification: PHI/PII identified
  - ✅ Encryption at rest: PostgreSQL (AES-256), Blob (AES-256)
  - ✅ Encryption in transit: TLS 1.2+ enforced
  - ✅ Key management: Azure Key Vault

- [x] **C1.2 - Disposal of Confidential Information**
  - ✅ Soft deletes (7-year retention)
  - ✅ Secure deletion process documented
  - ✅ Audit trail of all deletions

---

### **Processing Integrity (PI1)**

- [x] **PI1.1 - Processing Integrity**
  - ✅ Input validation (Zod schemas in NestJS)
  - ✅ Error handling and logging
  - ✅ Transaction management (ACID compliance)
  - ✅ Queue-based processing (Service Bus)

- [x] **PI1.4 - Processing Errors**
  - ✅ Dead-letter queues (Service Bus)
  - ✅ Application Insights error tracking
  - ✅ Automated alerts on errors

---

### **Privacy (P1)**

- [x] **P1.1 - Notice**
  - ✅ Privacy policy (application requirement)
  - ✅ Consent management (application requirement)

- [x] **P1.2 - Choice and Consent**
  - ✅ Opt-in for communications
  - ✅ Data access requests supported

- [x] **P8.1 - Data Retention**
  - ✅ Audit logs: 7-year retention (Blob Storage)
  - ✅ Application logs: 90-day retention (Log Analytics)
  - ✅ User data: Soft delete (never hard delete)

---

## 🎯 SOC 2 Audit Preparation Timeline

### **Month 1-2: Foundation**

- [x] Deploy all 22 required services
- [x] Configure encryption (TLS 1.2+, AES-256)
- [x] Set up audit logging (7-year retention)
- [x] Configure RBAC and data scoping
- [x] Enable Microsoft Defender for Cloud

### **Month 3: Security Hardening**

- [x] Security assessment (vulnerability scan)
- [x] Penetration testing (3rd party)
- [x] Azure Policy rules enforcement
- [x] Disaster recovery drill
- [x] Incident response plan documented

### **Month 4: Monitoring & Documentation**

- [x] 24/7 monitoring configured
- [x] Alert runbooks documented
- [x] Security policies documented
- [x] Access control policies documented
- [x] Data retention policies documented

### **Month 5-6: Readiness Assessment**

- [x] Pre-audit (internal or 3rd party)
- [x] Gap analysis and remediation
- [x] Control testing (90-day evidence period starts)
- [x] Evidence collection automation

### **Month 7-9: Evidence Collection**

- [x] 90-day monitoring period (SOC 2 Type I requirement)
- [x] Weekly evidence reviews
- [x] Incident tracking and response
- [x] Access reviews (quarterly)

### **Month 10-12: Audit Execution**

- [x] SOC 2 Type I audit (point-in-time)
- [x] Auditor interviews and evidence review
- [x] Remediation of findings
- [x] SOC 2 report issuance

### **Year 2: SOC 2 Type II**

- [x] 12-month monitoring period
- [x] Quarterly access reviews
- [x] Annual penetration testing
- [x] SOC 2 Type II audit

---

## 🚨 Common SOC 2 Audit Failures (Avoid These!)

| Issue                           | Azure Service                              | Prevention                                      |
| ------------------------------- | ------------------------------------------ | ----------------------------------------------- |
| **Hardcoded secrets in code**   | ❌ None → ✅ Key Vault                     | Use Key Vault + managed identities              |
| **No audit trail**              | ❌ None → ✅ Log Analytics                 | Enable 7-year log retention                     |
| **Public IPs on backend**       | ❌ Public IP → ✅ VNet + Private Endpoints | Use private endpoints for all backend resources |
| **No vulnerability scanning**   | ❌ None → ✅ Defender for Cloud            | Enable container scanning in ACR                |
| **No monitoring/alerting**      | ❌ None → ✅ Azure Monitor                 | Set up 24/7 monitoring with alerts              |
| **No disaster recovery plan**   | ❌ None → ✅ Azure Backup                  | Document RTO/RPO, test quarterly                |
| **Weak passwords**              | ❌ Passwords → ✅ Managed Identities       | Use passwordless auth via Azure AD              |
| **No encryption**               | ❌ HTTP → ✅ HTTPS only                    | Enforce TLS 1.2+ via Application Gateway        |
| **No access controls**          | ❌ Open access → ✅ RBAC                   | Implement role-based data scoping               |
| **No configuration management** | ❌ Manual → ✅ Azure Policy                | Automate compliance enforcement                 |

---

## 📊 SOC 2 Service Mapping

### **Trust Service Criteria → Azure Services**

| SOC 2 Criteria                 | Azure Services Used                                                          |
| ------------------------------ | ---------------------------------------------------------------------------- |
| **CC1 - Control Environment**  | Azure Policy, Azure AD, Key Vault                                            |
| **CC2 - Communication**        | Log Analytics (audit logs), Service Health (incident comms)                  |
| **CC3 - Risk Assessment**      | Microsoft Defender for Cloud (threat detection)                              |
| **CC4 - Monitoring**           | Azure Monitor, Application Insights, Log Analytics                           |
| **CC5 - Control Activities**   | Azure Policy, NSGs, WAF, RBAC                                                |
| **CC6 - Logical Access**       | Azure AD, Key Vault, VNet, Private Endpoints, WAF                            |
| **CC7 - System Operations**    | AKS, Azure Monitor, Application Insights, Service Health                     |
| **CC8 - Change Management**    | Azure DevOps, GitHub Actions, IaC (Terraform/Bicep)                          |
| **CC9 - Risk Mitigation**      | Microsoft Defender for Cloud, Azure Backup, DDoS Protection (Basic)          |
| **A1 - Availability**          | AKS (multi-zone), PostgreSQL (zone-redundant), Azure Backup, Azure Monitor   |
| **C1 - Confidentiality**       | Key Vault, TLS 1.2+, AES-256 encryption, VNet, Private Endpoints             |
| **PI1 - Processing Integrity** | Service Bus, Application Insights, Azure Monitor, input validation (NestJS)  |
| **P1-P8 - Privacy**            | Data scoping (RBAC), soft deletes, audit logs (7-year retention), encryption |

---

## ✅ Minimum Viable SOC 2 Architecture

```
Internet Users (Web + Mobile)
         ↓
Application Gateway (WAF + TLS 1.2+) ← SOC 2: Security
         ↓
Azure NAT Gateway ← SOC 2: Processing Integrity
         ↓
    ┌────┴────┐
    ↓         ↓
Next.js   NestJS Backend
(VNet private subnet) ← SOC 2: Confidentiality
         ↓
    ┌────┴────┬────────────┐
    ↓         ↓            ↓
PostgreSQL  Redis  Blob Storage (7-year logs)
(Zone-redundant) ← SOC 2: Availability
(TLS + AES-256) ← SOC 2: Confidentiality
         ↓
Azure Key Vault ← SOC 2: Security (NO hardcoded secrets)
         ↓
Azure AD + Managed Identities ← SOC 2: Security (Passwordless auth)
         ↓
Microsoft Defender for Cloud ← SOC 2: Security (Threat detection)
         ↓
Azure Policy ← SOC 2: Processing Integrity (Automated compliance)
         ↓
Azure Monitor + App Insights + Log Analytics ← SOC 2: All criteria
         ↓
Azure Backup ← SOC 2: Availability (DR plan)
         ↓
Service Bus ← SOC 2: Processing Integrity (Guaranteed delivery)
```

---

## 🎓 Key Takeaways for SOC 2 Compliance

### ✅ **DO THIS:**

1. **Use all 22 required services** - Non-negotiable for SOC 2
2. **Enable audit logging everywhere** - 7-year retention in Log Analytics
3. **No hardcoded secrets** - Use Key Vault + managed identities
4. **Private endpoints only** - No public IPs on backend resources
5. **Encryption everywhere** - TLS 1.2+ (transit), AES-256 (rest)
6. **24/7 monitoring** - Azure Monitor + Application Insights
7. **Automated compliance** - Azure Policy enforces rules
8. **Document everything** - Policies, procedures, runbooks
9. **Test disaster recovery** - Quarterly DR drills
10. **Security scanning** - Microsoft Defender for Cloud enabled

### ❌ **DON'T DO THIS:**

1. Skip any of the 22 required services
2. Use hardcoded secrets or passwords
3. Allow public IP addresses on backend resources
4. Skip audit logging (instant audit failure)
5. Use HTTP instead of HTTPS
6. Deploy without monitoring/alerting
7. Skip disaster recovery testing
8. Manual configuration (use IaC + Azure Policy)
9. Hard delete user data (use soft deletes)
10. Skip security scanning (vulnerability management required)

---

## 📞 Next Steps

### **Week 1: Start with Critical Services (Can't skip these)**

1. ✅ Azure Key Vault
2. ✅ Azure Active Directory (Managed Identities)
3. ✅ Microsoft Defender for Cloud
4. ✅ Azure Policy
5. ✅ Log Analytics (7-year audit logs)

### **Week 2: Deploy Core Infrastructure**

6. ✅ VNet + Private Endpoints
7. ✅ AKS (multi-zone)
8. ✅ PostgreSQL (zone-redundant)
9. ✅ Application Gateway (WAF)
10. ✅ Azure Monitor + Application Insights

### **Week 3-4: Complete Remaining Services**

11-22. All other required services

### **Month 2: Security Hardening**

- Penetration testing
- Vulnerability remediation
- Policy documentation

### **Month 3-6: Pre-Audit Readiness**

- Internal audit
- Gap analysis
- Evidence collection

---

**Document Version**: 3.0 - SOC 2 Compliance Edition
**Last Updated**: 2026-02-10
**Author**: Solutions Architect + Compliance Team
**Status**: Final - Ready for SOC 2 Audit
**Total Required Services**: 22 (MANDATORY for SOC 2)
**Total Recommended**: 23 (Auditors will ask)
**Total Optional**: 26 (Enterprise nice-to-have)

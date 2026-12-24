# Kubernetes Deployment untuk Jenkins di Biny Project

## Overview
Kubernetes manifests untuk deploy Jenkins di cluster K8s untuk Biny DevSecOps Pipeline.

## File Structure

```
k8/
├── 01-namespace.yaml         # Jenkins namespace
├── 02-storage.yaml           # PersistentVolume & PVC
├── 03-secrets.yaml           # Docker, GitHub, Gemini credentials
├── 04-configmap.yaml         # Jenkins configuration
├── 05-deployment.yaml        # Main Jenkins deployment
├── 06-service.yaml           # LoadBalancer & Internal services
├── 07-rbac.yaml              # ServiceAccount & ClusterRole
├── 08-hpa.yaml               # Horizontal Pod Autoscaler
├── 09-pdb.yaml               # Pod Disruption Budget
└── README.md                 # Documentation
```

## Deployment Steps

### 1. Create Namespace & Storage
```bash
kubectl apply -f 01-namespace.yaml
kubectl apply -f 02-storage.yaml
```

### 2. Add Secrets (Edit values first!)
```bash
# Edit 03-secrets.yaml dengan credentials:
# - DOCKER_USERNAME & DOCKER_PASSWORD (GHCR)
# - GITHUB_TOKEN
# - GEMINI_API_KEY

kubectl apply -f 03-secrets.yaml
```

### 3. Apply ConfigMap & RBAC
```bash
kubectl apply -f 04-configmap.yaml
kubectl apply -f 07-rbac.yaml
```

### 4. Deploy Jenkins
```bash
kubectl apply -f 05-deployment.yaml
kubectl apply -f 06-service.yaml
```

### 5. Auto-scaling & High Availability
```bash
kubectl apply -f 08-hpa.yaml
kubectl apply -f 09-pdb.yaml
```

### 6. Verify Deployment
```bash
# Check pods
kubectl get pods -n jenkins

# Check services
kubectl get svc -n jenkins

# View logs
kubectl logs -n jenkins deployment/jenkins -f

# Get LoadBalancer IP
kubectl get svc jenkins -n jenkins
```

## Configuration Details

### Storage
- **Size**: 20Gi PersistentVolume
- **Path**: /data/jenkins (host path)
- **Mode**: ReadWriteOnce

### Jenkins Resources
- **CPU Request**: 500m
- **CPU Limit**: 2000m
- **Memory Request**: 1Gi
- **Memory Limit**: 2Gi

### Autoscaling
- **Min Replicas**: 1
- **Max Replicas**: 3
- **CPU Threshold**: 70%
- **Memory Threshold**: 80%

### High Availability
- **Pod Disruption Budget**: Min 1 available
- **Liveness Probe**: HTTP /login (90s delay, 10s interval)
- **Readiness Probe**: HTTP /login (60s delay, 10s interval)

## Credentials Management

### Docker Registry (GHCR)
```yaml
DOCKER_REGISTRY: ghcr.io
DOCKER_USERNAME: <github-username>
DOCKER_PASSWORD: <github-pat>
```

### GitHub Integration
```yaml
GITHUB_TOKEN: <personal-access-token>
GITHUB_USERNAME: <github-username>
```

### Gemini AI API
```yaml
GEMINI_API_KEY: <secret-api-key>
```

## Network Configuration

### LoadBalancer Service
- **Port 80 (HTTP)** → Container 8080 (Jenkins UI)
- **Port 50000 (Agent)** → Container 50000 (Jenkins Agents)
- **Type**: LoadBalancer (external access)

### Internal Service
- **Port 8080** → Pod 8080 (Jenkins UI)
- **Port 50000** → Pod 50000 (Agents)
- **Type**: ClusterIP (internal only)

## Security

### RBAC
- **ServiceAccount**: jenkins
- **ClusterRole**: Create/delete pods, view logs
- **Permissions**: Pod execution, PVC access

### Pod Security
- **fsGroup**: 1000
- **runAsUser**: 1000 (non-root)

### Secrets
- Mounted as environment variables
- Not exposed in pod definitions
- Use external secret management for production

## Troubleshooting

### Jenkins Pod Stuck in Pending
```bash
kubectl describe pod -n jenkins jenkins-<pod-id>
# Check PVC binding, storage availability
```

### High Memory Usage
```bash
# Increase JAVA_OPTS limit in ConfigMap
# Edit 04-configmap.yaml and reapply
kubectl rollout restart deployment/jenkins -n jenkins
```

### Docker Socket Mount Issues
```bash
# Verify host has Docker running
# Check permissions on /var/run/docker.sock
ls -la /var/run/docker.sock
```

### Access Jenkins UI
```bash
# Get LoadBalancer IP
kubectl get svc jenkins -n jenkins
# Access at: http://<EXTERNAL-IP>:80
```

## Production Checklist

- [ ] Configure Docker credentials in secrets
- [ ] Configure GitHub PAT in secrets
- [ ] Configure Gemini API key in secrets
- [ ] Update storage class if using different backend
- [ ] Setup ingress instead of LoadBalancer (optional)
- [ ] Configure backup strategy for PVC
- [ ] Setup monitoring with Prometheus
- [ ] Configure persistent agent nodes
- [ ] Setup Jenkins admin user
- [ ] Configure GitHub webhook

## Backup & Recovery

### Backup Jenkins Data
```bash
kubectl exec -n jenkins deployment/jenkins -- \
  tar czf /tmp/jenkins-backup.tar.gz /var/jenkins_home/
kubectl cp jenkins/jenkins-<pod>:/tmp/jenkins-backup.tar.gz ./jenkins-backup.tar.gz
```

### Restore Jenkins Data
```bash
kubectl cp ./jenkins-backup.tar.gz jenkins/jenkins-<pod>:/tmp/
kubectl exec -n jenkins deployment/jenkins -- \
  tar xzf /tmp/jenkins-backup.tar.gz -C /
kubectl rollout restart deployment/jenkins -n jenkins
```

## Scaling Guidelines

- **Small**: 1 replica, 1Gi memory
- **Medium**: 2 replicas, 2Gi memory each
- **Large**: 3 replicas, 3Gi memory each
- **Extra Large**: 3+ replicas, custom resources

---

**Last Updated**: 2026-12-24
**Kubernetes Version**: 1.20+
**Jenkins Version**: 2.387.3 LTS
**Status**: Production Ready

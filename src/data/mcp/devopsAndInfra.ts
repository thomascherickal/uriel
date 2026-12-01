import { expandSeeds } from './seedHelper';

export const DEVOPS_INFRA_MCP_SEEDS = expandSeeds('Engineering & DevOps', [
  ['gitlab', 'GitLab', 'mcp/gitlab', 'Manage GitLab repositories, merge requests, issues, and CI/CD pipelines.'],
  ['bitbucket', 'Bitbucket', 'mcp/bitbucket', 'Inspect Bitbucket pull requests, branches, and workspace pipelines.'],
  ['docker', 'Docker Engine', 'mcp/docker', 'Inspect local containers, images, compose stacks, and runtime logs.'],
  ['kubernetes', 'Kubernetes (kubectl)', 'mcp/kubernetes', 'Query cluster pods, deployments, services, and rollout health.'],
  ['terraform', 'Terraform Cloud', 'mcp/terraform', 'Inspect IaC workspaces, plan diffs, state locks, and module runs.'],
  ['aws', 'AWS Cloud', 'mcp/aws', 'Query S3 buckets, Lambda logs, ECS services, and CloudWatch alarms.'],
  ['gcp', 'Google Cloud (GCP)', 'google/gcp', 'Manage Cloud Run, GKE, Cloud Storage, and IAM policies.', 'gemini'],
  ['azure', 'Microsoft Azure', 'mcp/azure', 'Inspect Azure App Service, AKS clusters, Key Vault, and Functions.'],
  ['netlify', 'Netlify', 'mcp/netlify', 'Deploy static sites, edge functions, env vars, and preview URLs.'],
  ['railway', 'Railway', 'mcp/railway', 'Manage full-stack services, Postgres instances, and deployment logs.'],
  ['fly-io', 'Fly.io', 'mcp/fly-io', 'Control global micro-VMs, volumes, secrets, and regional routing.'],
  ['render', 'Render', 'mcp/render', 'Monitor web services, cron jobs, static sites, and build deploys.'],
  ['circleci', 'CircleCI', 'mcp/circleci', 'Inspect CI workflows, test artifacts, and flaky build diagnostics.'],
  ['gh-actions', 'GitHub Actions', 'mcp/github-actions', 'Trigger workflows, inspect job logs, and audit OSV security scans.'],
  ['buildkite', 'Buildkite', 'mcp/buildkite', 'Monitor hybrid CI agents, pipeline steps, and release annotations.'],
  ['argocd', 'ArgoCD', 'mcp/argocd', 'Track GitOps sync state, drift diffs, and Kubernetes rollbacks.'],
  ['hashicorp-vault', 'HashiCorp Vault', 'mcp/hashicorp-vault', 'Read scoped secret metadata, lease TTLs, and PKI audit trails.'],
  ['pulumi', 'Pulumi', 'mcp/pulumi', 'Inspect TypeScript/Python infrastructure stacks and preview diffs.'],
]);

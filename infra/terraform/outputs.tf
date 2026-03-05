output "api_url" {
  description = "API service URL"
  value       = google_cloud_run_v2_service.api.uri
}

output "web_url" {
  description = "Web frontend URL"
  value       = google_cloud_run_v2_service.web.uri
}

output "orchestrator_url" {
  description = "Orchestrator service URL (internal)"
  value       = google_cloud_run_v2_service.orchestrator.uri
}

output "db_instance_name" {
  description = "Cloud SQL instance name"
  value       = google_sql_database_instance.orbit.name
}

output "db_connection_name" {
  description = "Cloud SQL connection name"
  value       = google_sql_database_instance.orbit.connection_name
}

output "redis_host" {
  description = "Redis host"
  value       = google_redis_instance.orbit.host
}

output "redis_port" {
  description = "Redis port"
  value       = google_redis_instance.orbit.port
}

output "artifact_registry" {
  description = "Artifact Registry repository"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.orbit.repository_id}"
}

output "artifacts_bucket" {
  description = "Cloud Storage bucket for artifacts"
  value       = google_storage_bucket.artifacts.name
}

output "api_service_account" {
  description = "API service account email"
  value       = google_service_account.orbit_api.email
}

output "orchestrator_service_account" {
  description = "Orchestrator service account email"
  value       = google_service_account.orbit_orchestrator.email
}

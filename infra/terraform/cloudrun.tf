# Cloud Run: API Service
resource "google_cloud_run_v2_service" "api" {
  name     = "orbit-api"
  location = var.region

  template {
    service_account = google_service_account.orbit_api.email

    scaling {
      min_instance_count = var.environment == "production" ? 1 : 0
      max_instance_count = 10
    }

    vpc_access {
      connector = google_vpc_access_connector.orbit.id
      egress    = "ALL_TRAFFIC"
    }

    containers {
      image = var.api_image != "" ? var.api_image : "gcr.io/${var.project_id}/orbit-api:latest"

      ports {
        container_port = 4000
      }

      resources {
        limits = {
          cpu    = "1000m"
          memory = "512Mi"
        }
      }

      env {
        name  = "NODE_ENV"
        value = var.environment
      }

      env {
        name  = "API_PORT"
        value = "4000"
      }

      env {
        name = "DATABASE_URL"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.db_url.secret_id
            version = "latest"
          }
        }
      }

      env {
        name  = "REDIS_URL"
        value = "redis://${google_redis_instance.orbit.host}:${google_redis_instance.orbit.port}"
      }

      env {
        name = "JWT_SECRET"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.jwt_secret.secret_id
            version = "latest"
          }
        }
      }

      env {
        name  = "KEYCLOAK_URL"
        value = var.keycloak_url
      }

      env {
        name  = "KEYCLOAK_REALM"
        value = var.keycloak_realm
      }

      env {
        name  = "KEYCLOAK_CLIENT_ID"
        value = var.keycloak_client_id
      }

      env {
        name  = "ORCHESTRATOR_URL"
        value = "https://orbit-orchestrator-${data.google_project.current.number}.${var.region}.run.app"
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }

  depends_on = [
    google_project_service.apis,
    google_secret_manager_secret_version.db_url,
    google_secret_manager_secret_version.jwt_secret,
  ]
}

# Cloud Run: Orchestrator Service
resource "google_cloud_run_v2_service" "orchestrator" {
  name     = "orbit-orchestrator"
  location = var.region

  template {
    service_account = google_service_account.orbit_orchestrator.email

    scaling {
      min_instance_count = var.environment == "production" ? 1 : 0
      max_instance_count = 5
    }

    vpc_access {
      connector = google_vpc_access_connector.orbit.id
      egress    = "ALL_TRAFFIC"
    }

    containers {
      image = var.orchestrator_image != "" ? var.orchestrator_image : "gcr.io/${var.project_id}/orbit-orchestrator:latest"

      ports {
        container_port = 5000
      }

      resources {
        limits = {
          cpu    = "2000m"
          memory = "1Gi"
        }
      }

      env {
        name  = "NODE_ENV"
        value = var.environment
      }

      env {
        name  = "ORCHESTRATOR_PORT"
        value = "5000"
      }

      env {
        name = "DATABASE_URL"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.db_url.secret_id
            version = "latest"
          }
        }
      }

      env {
        name  = "REDIS_URL"
        value = "redis://${google_redis_instance.orbit.host}:${google_redis_instance.orbit.port}"
      }

      env {
        name  = "GCP_PROJECT_ID"
        value = var.project_id
      }

      env {
        name  = "GCP_REGION"
        value = var.region
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }

  depends_on = [
    google_project_service.apis,
    google_secret_manager_secret_version.db_url,
  ]
}

# Cloud Run: Web Frontend
resource "google_cloud_run_v2_service" "web" {
  name     = "orbit-web"
  location = var.region

  template {
    scaling {
      min_instance_count = var.environment == "production" ? 1 : 0
      max_instance_count = 10
    }

    containers {
      image = var.web_image != "" ? var.web_image : "gcr.io/${var.project_id}/orbit-web:latest"

      ports {
        container_port = 3000
      }

      resources {
        limits = {
          cpu    = "1000m"
          memory = "256Mi"
        }
      }

      env {
        name  = "VITE_API_URL"
        value = google_cloud_run_v2_service.api.uri
      }

      env {
        name  = "VITE_WS_URL"
        value = replace(google_cloud_run_v2_service.api.uri, "https://", "wss://")
      }

      env {
        name  = "VITE_KEYCLOAK_URL"
        value = var.keycloak_url
      }

      env {
        name  = "VITE_KEYCLOAK_REALM"
        value = var.keycloak_realm
      }

      env {
        name  = "VITE_KEYCLOAK_CLIENT_ID"
        value = var.keycloak_client_id
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }

  depends_on = [google_project_service.apis]
}

# Make services publicly accessible
resource "google_cloud_run_v2_service_iam_member" "api_public" {
  name     = google_cloud_run_v2_service.api.name
  location = google_cloud_run_v2_service.api.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_cloud_run_v2_service_iam_member" "web_public" {
  name     = google_cloud_run_v2_service.web.name
  location = google_cloud_run_v2_service.web.location
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# Orchestrator should only be called by API (internal)
resource "google_cloud_run_v2_service_iam_member" "orchestrator_api" {
  name     = google_cloud_run_v2_service.orchestrator.name
  location = google_cloud_run_v2_service.orchestrator.location
  role     = "roles/run.invoker"
  member   = "serviceAccount:${google_service_account.orbit_api.email}"
}

data "google_project" "current" {}

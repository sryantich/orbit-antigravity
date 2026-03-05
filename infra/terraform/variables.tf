variable "project_id" {
  description = "GCP Project ID"
  type        = string
}

variable "region" {
  description = "GCP Region"
  type        = string
  default     = "us-central1"
}

variable "environment" {
  description = "Environment (development, staging, production)"
  type        = string
  default     = "development"

  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment must be development, staging, or production."
  }
}

variable "db_tier" {
  description = "Cloud SQL machine tier"
  type        = string
  default     = "db-f1-micro"
}

variable "api_image" {
  description = "API container image"
  type        = string
  default     = ""
}

variable "web_image" {
  description = "Web container image"
  type        = string
  default     = ""
}

variable "orchestrator_image" {
  description = "Orchestrator container image"
  type        = string
  default     = ""
}

variable "keycloak_url" {
  description = "Keycloak URL"
  type        = string
  default     = ""
}

variable "keycloak_realm" {
  description = "Keycloak realm"
  type        = string
  default     = "orbit"
}

variable "keycloak_client_id" {
  description = "Keycloak client ID"
  type        = string
  default     = "orbit-web"
}

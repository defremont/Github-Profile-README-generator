#!/bin/bash

# GitHub README Generator Deployment Script
# This script handles deployment to various environments

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="github-readme-generator"
DOCKER_REGISTRY="your-registry.com"
BACKEND_IMAGE="${DOCKER_REGISTRY}/${PROJECT_NAME}-backend"
FRONTEND_IMAGE="${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend"

# Helper functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Show usage
show_usage() {
    echo "Usage: $0 [ENVIRONMENT] [OPTIONS]"
    echo ""
    echo "Environments:"
    echo "  development  Deploy to development environment"
    echo "  staging      Deploy to staging environment"
    echo "  production   Deploy to production environment"
    echo ""
    echo "Options:"
    echo "  --build-only    Only build images, don't deploy"
    echo "  --no-cache      Build without using cache"
    echo "  --skip-tests    Skip running tests"
    echo "  --force         Force deployment even if tests fail"
    echo ""
    echo "Examples:"
    echo "  $0 development"
    echo "  $0 production --no-cache"
    echo "  $0 staging --build-only"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if Docker is installed and running
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
        exit 1
    fi
    
    if ! docker info &> /dev/null; then
        log_error "Docker daemon is not running"
        exit 1
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed"
        exit 1
    fi
    
    # Check if required environment variables are set
    if [[ "$ENVIRONMENT" == "production" ]]; then
        if [[ -z "$ANTHROPIC_API_KEY" ]]; then
            log_error "ANTHROPIC_API_KEY environment variable is required for production"
            exit 1
        fi
        
        if [[ -z "$JWT_SECRET" ]]; then
            log_error "JWT_SECRET environment variable is required for production"
            exit 1
        fi
    fi
    
    log_success "Prerequisites check passed"
}

# Run tests
run_tests() {
    if [[ "$SKIP_TESTS" == "true" ]]; then
        log_warn "Skipping tests"
        return 0
    fi
    
    log_info "Running tests..."
    
    # Install dependencies if needed
    if [[ ! -d "node_modules" ]]; then
        log_info "Installing dependencies..."
        npm install
    fi
    
    # Run backend tests
    log_info "Running backend tests..."
    cd backend
    if [[ ! -d "node_modules" ]]; then
        npm install
    fi
    npm test || {
        if [[ "$FORCE" != "true" ]]; then
            log_error "Backend tests failed"
            exit 1
        else
            log_warn "Backend tests failed but continuing due to --force flag"
        fi
    }
    cd ..
    
    # Run frontend tests
    log_info "Running frontend tests..."
    cd frontend
    if [[ ! -d "node_modules" ]]; then
        npm install
    fi
    npm test || {
        if [[ "$FORCE" != "true" ]]; then
            log_error "Frontend tests failed"
            exit 1
        else
            log_warn "Frontend tests failed but continuing due to --force flag"
        fi
    }
    cd ..
    
    log_success "All tests passed"
}

# Build Docker images
build_images() {
    log_info "Building Docker images..."
    
    # Get version from package.json
    VERSION=$(node -p "require('./package.json').version")
    GIT_SHA=$(git rev-parse --short HEAD)
    BUILD_TAG="${VERSION}-${GIT_SHA}"
    
    CACHE_FLAG=""
    if [[ "$NO_CACHE" == "true" ]]; then
        CACHE_FLAG="--no-cache"
    fi
    
    # Build backend image
    log_info "Building backend image..."
    docker build $CACHE_FLAG \
        -f docker/Dockerfile.backend \
        -t "${BACKEND_IMAGE}:${BUILD_TAG}" \
        -t "${BACKEND_IMAGE}:latest" \
        .
    
    # Build frontend image
    log_info "Building frontend image..."
    docker build $CACHE_FLAG \
        -f docker/Dockerfile.frontend \
        -t "${FRONTEND_IMAGE}:${BUILD_TAG}" \
        -t "${FRONTEND_IMAGE}:latest" \
        .
    
    log_success "Images built successfully"
    echo "Backend image: ${BACKEND_IMAGE}:${BUILD_TAG}"
    echo "Frontend image: ${FRONTEND_IMAGE}:${BUILD_TAG}"
}

# Push images to registry
push_images() {
    log_info "Pushing images to registry..."
    
    VERSION=$(node -p "require('./package.json').version")
    GIT_SHA=$(git rev-parse --short HEAD)
    BUILD_TAG="${VERSION}-${GIT_SHA}"
    
    docker push "${BACKEND_IMAGE}:${BUILD_TAG}"
    docker push "${BACKEND_IMAGE}:latest"
    docker push "${FRONTEND_IMAGE}:${BUILD_TAG}"
    docker push "${FRONTEND_IMAGE}:latest"
    
    log_success "Images pushed to registry"
}

# Deploy to environment
deploy() {
    log_info "Deploying to ${ENVIRONMENT} environment..."
    
    case $ENVIRONMENT in
        "development")
            deploy_development
            ;;
        "staging")
            deploy_staging
            ;;
        "production")
            deploy_production
            ;;
        *)
            log_error "Unknown environment: $ENVIRONMENT"
            exit 1
            ;;
    esac
}

# Development deployment
deploy_development() {
    log_info "Starting development deployment..."
    
    # Use docker-compose for development
    docker-compose down
    docker-compose up --build -d
    
    # Wait for services to be ready
    wait_for_services "http://localhost:3000/health" "http://localhost:3001/health"
    
    log_success "Development deployment completed"
    echo "Backend: http://localhost:3000"
    echo "Frontend: http://localhost:3001"
}

# Staging deployment
deploy_staging() {
    log_info "Starting staging deployment..."
    
    # Use production compose file for staging
    docker-compose -f docker-compose.prod.yml down
    docker-compose -f docker-compose.prod.yml up --build -d
    
    # Wait for services to be ready
    wait_for_services "http://localhost:3000/health" "http://localhost/health"
    
    # Run smoke tests
    run_smoke_tests "staging"
    
    log_success "Staging deployment completed"
}

# Production deployment
deploy_production() {
    log_info "Starting production deployment..."
    
    # Backup current deployment
    backup_deployment
    
    # Deploy new version
    docker-compose -f docker-compose.prod.yml down
    docker-compose -f docker-compose.prod.yml up --build -d
    
    # Wait for services to be ready
    wait_for_services "http://localhost:3000/health" "http://localhost/health"
    
    # Run smoke tests
    run_smoke_tests "production"
    
    # Clean up old images
    cleanup_old_images
    
    log_success "Production deployment completed"
}

# Wait for services to be ready
wait_for_services() {
    local services=("$@")
    local max_attempts=30
    local wait_time=10
    
    for service in "${services[@]}"; do
        log_info "Waiting for service: $service"
        
        for ((i=1; i<=max_attempts; i++)); do
            if curl -f -s "$service" > /dev/null; then
                log_success "Service is ready: $service"
                break
            elif [[ $i -eq $max_attempts ]]; then
                log_error "Service failed to start: $service"
                exit 1
            else
                log_info "Attempt $i/$max_attempts - waiting ${wait_time}s..."
                sleep $wait_time
            fi
        done
    done
}

# Run smoke tests
run_smoke_tests() {
    local environment=$1
    log_info "Running smoke tests for $environment..."
    
    # Basic health checks
    curl -f "http://localhost:3000/health" || {
        log_error "Backend health check failed"
        exit 1
    }
    
    curl -f "http://localhost/health" || {
        log_error "Frontend health check failed"
        exit 1
    }
    
    # Test API endpoints
    curl -f "http://localhost:3000/api/github/rate-limit" || {
        log_error "GitHub API endpoint test failed"
        exit 1
    }
    
    log_success "Smoke tests passed"
}

# Backup current deployment
backup_deployment() {
    log_info "Creating deployment backup..."
    
    local backup_dir="backups/$(date +%Y%m%d_%H%M%S)"
    mkdir -p "$backup_dir"
    
    # Backup current images
    docker save "${BACKEND_IMAGE}:latest" | gzip > "${backup_dir}/backend.tar.gz"
    docker save "${FRONTEND_IMAGE}:latest" | gzip > "${backup_dir}/frontend.tar.gz"
    
    # Backup configuration
    cp docker-compose.prod.yml "$backup_dir/"
    cp -r backend/.env "$backup_dir/" 2>/dev/null || true
    
    log_success "Backup created in $backup_dir"
}

# Cleanup old Docker images
cleanup_old_images() {
    log_info "Cleaning up old Docker images..."
    
    # Remove dangling images
    docker image prune -f
    
    # Remove old tagged images (keep last 5)
    docker images "${BACKEND_IMAGE}" --format "table {{.Tag}}" | \
        tail -n +2 | head -n -5 | \
        xargs -I {} docker rmi "${BACKEND_IMAGE}:{}" 2>/dev/null || true
        
    docker images "${FRONTEND_IMAGE}" --format "table {{.Tag}}" | \
        tail -n +2 | head -n -5 | \
        xargs -I {} docker rmi "${FRONTEND_IMAGE}:{}" 2>/dev/null || true
    
    log_success "Cleanup completed"
}

# Rollback deployment
rollback() {
    log_error "Deployment failed, initiating rollback..."
    
    # Find latest backup
    local latest_backup=$(ls -t backups/ | head -n1)
    
    if [[ -z "$latest_backup" ]]; then
        log_error "No backup found for rollback"
        exit 1
    fi
    
    log_info "Rolling back to backup: $latest_backup"
    
    # Restore images
    docker load < "backups/${latest_backup}/backend.tar.gz"
    docker load < "backups/${latest_backup}/frontend.tar.gz"
    
    # Restart services
    docker-compose -f docker-compose.prod.yml down
    docker-compose -f docker-compose.prod.yml up -d
    
    log_success "Rollback completed"
}

# Main deployment process
main() {
    log_info "Starting deployment process..."
    log_info "Environment: $ENVIRONMENT"
    log_info "Build only: $BUILD_ONLY"
    log_info "No cache: $NO_CACHE"
    log_info "Skip tests: $SKIP_TESTS"
    log_info "Force: $FORCE"
    
    # Trap errors for rollback
    trap 'log_error "Deployment failed"; rollback' ERR
    
    check_prerequisites
    run_tests
    build_images
    
    if [[ "$BUILD_ONLY" != "true" ]]; then
        if [[ "$ENVIRONMENT" == "production" || "$ENVIRONMENT" == "staging" ]]; then
            push_images
        fi
        deploy
    fi
    
    log_success "Deployment process completed successfully!"
}

# Parse command line arguments
ENVIRONMENT=""
BUILD_ONLY="false"
NO_CACHE="false"
SKIP_TESTS="false"
FORCE="false"

while [[ $# -gt 0 ]]; do
    case $1 in
        development|staging|production)
            ENVIRONMENT="$1"
            shift
            ;;
        --build-only)
            BUILD_ONLY="true"
            shift
            ;;
        --no-cache)
            NO_CACHE="true"
            shift
            ;;
        --skip-tests)
            SKIP_TESTS="true"
            shift
            ;;
        --force)
            FORCE="true"
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            log_error "Unknown argument: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Validate environment
if [[ -z "$ENVIRONMENT" ]]; then
    log_error "Environment is required"
    show_usage
    exit 1
fi

# Run main function
main
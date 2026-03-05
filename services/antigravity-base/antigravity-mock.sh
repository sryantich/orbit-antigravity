#!/bin/bash
# Mock Antigravity CLI for development/testing
# Replace with actual Antigravity CLI when available

set -e

COMMAND="${1:-help}"
shift || true

case "$COMMAND" in
    run)
        echo "=== Antigravity Mock Agent ===" >&2

        PROMPT=""
        MODE="interactive"
        OUTPUT_FORMAT="text"

        while [[ $# -gt 0 ]]; do
            case "$1" in
                --prompt)
                    PROMPT="$2"
                    shift 2
                    ;;
                --mode)
                    MODE="$2"
                    shift 2
                    ;;
                --output)
                    OUTPUT_FORMAT="$2"
                    shift 2
                    ;;
                *)
                    shift
                    ;;
            esac
        done

        echo "Prompt: $PROMPT" >&2
        echo "Mode: $MODE" >&2

        # Simulate agent execution
        sleep 2

        # Output mock artifact requiring approval
        if [[ "$OUTPUT_FORMAT" == "json" ]]; then
            cat << 'EOF'
{
    "artifact": {
        "type": "plan",
        "content": {
            "title": "Implementation Plan",
            "steps": [
                {"id": "1", "description": "Analyze codebase structure", "status": "completed"},
                {"id": "2", "description": "Implement changes", "status": "pending"},
                {"id": "3", "description": "Run tests", "status": "pending"},
                {"id": "4", "description": "Create commit", "status": "pending"}
            ],
            "filesAffected": ["src/index.ts", "src/utils.ts"]
        },
        "description": "Ready to implement changes to 2 files"
    },
    "currentStep": 1,
    "totalSteps": 4
}
EOF
        else
            echo "Plan generated. Awaiting approval..."
        fi
        ;;

    continue)
        if [[ "$1" == "--approved" ]]; then
            echo "Continuing with approved plan..." >&2
            sleep 1
            echo '{"status": "completed", "message": "Changes applied successfully"}'
        elif [[ "$1" == "--rejected" ]]; then
            echo "Handling rejection..." >&2
            FEEDBACK=""
            if [[ "$2" == "--feedback" ]]; then
                FEEDBACK="$3"
            fi
            echo "Feedback: $FEEDBACK" >&2
            echo '{"status": "revised", "message": "Plan revised based on feedback"}'
        fi
        ;;

    daemon)
        PORT="${2:-3333}"
        echo "Starting Antigravity daemon on port $PORT..." >&2

        # Simple HTTP server for health checks
        while true; do
            echo -e "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n{\"status\":\"healthy\",\"version\":\"mock-1.0.0\"}" | nc -l -p "$PORT" -q 1 2>/dev/null || true
        done
        ;;

    version)
        echo "antigravity-mock 1.0.0"
        ;;

    help|*)
        cat << 'EOF'
Antigravity Mock CLI

Usage:
    antigravity run --prompt "..." [--mode headless] [--output json]
    antigravity continue --approved
    antigravity continue --rejected [--feedback "..."]
    antigravity daemon --port 3333
    antigravity version
    antigravity help

This is a mock implementation for development purposes.
EOF
        ;;
esac

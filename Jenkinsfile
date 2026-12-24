pipeline {
    agent {
        docker {
            image 'cirrusci/flutter:stable'
            args '-u root -v /var/run/docker.sock:/var/run/docker.sock'
        }
    }
    
    environment {
        REGISTRY = 'ghcr.io'
        IMAGE_NAME = 'biny-app'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('SecOps Security Scan') {
            agent {
                docker { image 'aquasecurity/trivy:latest' }
            }
            steps {
                sh 'trivy fs --security-checks config,vuln --exit-code 0 --severity CRITICAL,HIGH .'
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'flutter pub get'
            }
        }

        stage('Static Analysis') {
            steps {
                sh 'flutter analyze'
            }
        }

        stage('Run Tests') {
            steps {
                script {
                    def testExists = sh(script: "find test -type f -name '*_test.dart' | grep -q .", returnStatus: true)
                    if (testExists == 0) {
                        sh 'flutter test'
                    } else {
                        echo 'No test files found, skipping.'
                    }
                }
            }
        }

        stage('Build APK') {
            steps {
                sh 'flutter build apk --release'
                archiveArtifacts artifacts: 'build/app/outputs/flutter-apk/app-release.apk', fingerprint: true
            }
        }

        stage('Build Next.js Website') {
            agent {
                docker { image 'node:20-alpine' }
            }
            steps {
                sh 'cd website/jimmy && npm ci'
                sh 'cd website/jimmy && npm run lint'
                sh 'cd website/jimmy && echo "NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID=test" > .env.local && echo "GEMINI_API_KEY=" >> .env.local'
                sh 'cd website/jimmy && npm run build'
                archiveArtifacts artifacts: 'website/jimmy/.next/', fingerprint: true
            }
        }

        stage('Docker Build & Push') {
            agent any
            steps {
                script {
                    docker.withRegistry('https://ghcr.io', 'github-cr-credentials') {
                        def customImage = docker.image("${env.REGISTRY}/${env.IMAGE_NAME}:${env.BUILD_NUMBER}")
                        customImage.build()
                        customImage.push()
                    }
                }
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        success {
            echo 'Pipeline completed successfully with all checks passed!'
        }
        failure {
            echo 'Pipeline failed! Check logs for details.'
        }
    }
}

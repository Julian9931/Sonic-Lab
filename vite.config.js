# Copy this file to .env and fill in real values.
# None of these are optional secrets I can generate for you —
# each one comes from registering an app in the provider's own console.

PORT=4000
CLIENT_URL=http://localhost:5173
SESSION_SECRET=replace_with_a_long_random_string
JWT_SECRET=replace_with_another_long_random_string

# --- Google (100% free) ---
# Get these from https://console.cloud.google.com/apis/credentials
# Create an "OAuth client ID" -> Web application
# Authorized redirect URI: http://localhost:4000/auth/google/callback
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# --- Microsoft (100% free) ---
# Get these from https://portal.azure.com -> App registrations -> New registration
# Redirect URI (Web): http://localhost:4000/auth/microsoft/callback
MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=

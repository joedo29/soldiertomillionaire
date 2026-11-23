#!/bin/zsh
# Re-mint the LinkedIn access token for the "S2M Social Publisher" app.
# Run: zsh ~/Claude/finance-blog/scripts/linkedin-token.sh
# Prompts for the code and secret (secret input is hidden), exchanges them,
# copies the new token to the clipboard, and checks it without posting anything.

CLIENT_ID=86carubske2gv1
REDIRECT=https://www.soldiertomillionaire.com/links
PERSON_URN=urn:li:person:xY5Vmy7v2w

echo "1) Open this link, click Allow, and copy the code= value from the address bar:"
echo "https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=$CLIENT_ID&redirect_uri=https%3A%2F%2Fwww.soldiertomillionaire.com%2Flinks&scope=openid%20profile%20email%20w_member_social&state=s2m"
echo
read "CODE?Paste the code (or the whole redirect URL): "
# Accept either the bare code or the full URL; strip &state=... and whitespace.
CODE=${CODE##*code=}; CODE=${CODE%%&*}; CODE=${CODE//[[:space:]]/}
read -s "SECRET?Paste the client secret (hidden): "; echo
SECRET=${SECRET//[[:space:]]/}

RESP=$(curl -s -X POST https://www.linkedin.com/oauth/v2/accessToken \
  --data-urlencode grant_type=authorization_code \
  --data-urlencode "code=$CODE" \
  --data-urlencode "redirect_uri=$REDIRECT" \
  --data-urlencode "client_id=$CLIENT_ID" \
  --data-urlencode "client_secret=$SECRET")
unset SECRET

TOKEN=$(print -r -- "$RESP" | sed -n 's/.*"access_token":"\([^"]*\)".*/\1/p')
if [[ -z $TOKEN ]]; then
  echo "Exchange failed: $RESP"
  echo "invalid_client = wrong secret (try the other one). invalid_grant = code expired or used; get a new one."
  exit 1
fi
EXPIRES=$(print -r -- "$RESP" | sed -n 's/.*"expires_in":\([0-9]*\).*/\1/p')
print -rn -- "$TOKEN" | pbcopy
echo "Got a new token, valid $(( EXPIRES / 86400 )) days. It is on your clipboard."

echo "Checking it (no post is created)..."
NAME=$(curl -s https://api.linkedin.com/v2/userinfo -H "Authorization: Bearer $TOKEN" | sed -n 's/.*"name":"\([^"]*\)".*/\1/p')
echo "  Token belongs to: ${NAME:-UNKNOWN (check failed)}"
CODE_UP=$(curl -s -o /dev/null -w '%{http_code}' -X POST 'https://api.linkedin.com/v2/assets?action=registerUpload' \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"registerUploadRequest\":{\"recipes\":[\"urn:li:digitalmediaRecipe:feedshare-image\"],\"owner\":\"$PERSON_URN\",\"serviceRelationships\":[{\"relationshipType\":\"OWNER\",\"identifier\":\"urn:li:userGeneratedContent\"}]}}")
echo "  Image upload permission: HTTP $CODE_UP $([[ $CODE_UP == 200 ]] && echo OK || echo FAILED)"
echo
echo "Next: claude.ai/code -> environment picker -> Default -> gear -> Edit cloud environment"
echo "-> Environment variables -> replace the LINKEDIN_ACCESS_TOKEN= value with your clipboard -> Save."

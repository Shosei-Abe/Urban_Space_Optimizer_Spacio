# Troubleshooting ERR_BLOCKED_BY_CLIENT Error

## Quick Fix Steps

### 1. **Disable Ad Blockers**
- Temporarily disable uBlock Origin, AdBlock Plus, or similar extensions
- Add `localhost:5173` to your ad blocker's whitelist
- Refresh the page

### 2. **Check Browser Extensions**
- Disable privacy/security extensions (Privacy Badger, Ghostery, etc.)
- Try opening in an incognito/private window
- Test in a different browser

### 3. **Clear Browser Data**
```bash
# Clear browser cache and cookies
# Chrome: Settings > Privacy > Clear browsing data
# Firefox: Settings > Privacy > Clear Data
```

### 4. **Environment Variables Check**
Make sure your `.env` file has valid values:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-key
```

### 5. **Network/Firewall Issues**
- Check if corporate firewall is blocking requests
- Try using a different network (mobile hotspot)
- Disable VPN if active

### 6. **Development Server Issues**
```bash
# Stop the dev server
Ctrl+C

# Clear npm cache
npm cache clean --force

# Restart dev server
npm run dev
```

## Most Common Causes

1. **Ad Blockers** - Block tracking scripts and APIs
2. **Privacy Extensions** - Block external API calls
3. **Corporate Firewalls** - Block certain domains
4. **Invalid API Keys** - Cause failed resource loads
5. **CORS Issues** - Browser blocks cross-origin requests

## Quick Test
Open browser console (F12) and look for specific blocked resources to identify the exact cause.
# Upgrading to Node.js 22

Your `.nvmrc` file specifies Node 22, but you currently have Node 16. Here's how to upgrade.

## Quick Check

```bash
node --version
# Current: v16.15.1
# Need: v22.x.x
```

## Option 1: Using Homebrew (macOS) - Easiest

```bash
# Install Node 22
brew install node@22

# Link it as the default
brew link node@22 --overwrite

# Verify
node --version  # Should show v22.x.x
npm --version   # Should be updated too

# Restart your terminal
exec zsh
```

## Option 2: Using nvm (Node Version Manager) - Recommended

nvm lets you easily switch between Node versions.

### First Time Setup

```bash
# Install nvm (if not already installed)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Reload your shell
exec zsh

# Verify nvm is installed
nvm --version
```

### Install Node 22

```bash
# Install Node 22
nvm install 22

# Use Node 22 in current session
nvm use 22

# Set as default for future sessions
nvm alias default 22

# Verify
node --version  # Should show v22.x.x
```

### Switch Between Versions

```bash
# List installed versions
nvm list

# Switch to a specific version
nvm use 22
nvm use 18

# Use default version
nvm use default
```

## Option 3: Using fnm (Fast Node Manager)

```bash
# Install fnm
brew install fnm

# Install Node 22
fnm install 22

# Use Node 22
fnm use 22

# Set as default
fnm default 22

# Verify
node --version
```

## Option 4: Direct Download

1. Go to https://nodejs.org/en/download
2. Download Node.js 22 LTS
3. Run installer
4. Follow prompts
5. Restart terminal and verify: `node --version`

## Option 5: Using Docker (No Installation)

If you don't want to upgrade your system Node:

```bash
# Run Next.js in Docker with Node 22
docker run -it \
  -v $(pwd):/app \
  -w /app \
  -p 3000:3000 \
  node:22-alpine \
  bash

# Inside Docker:
npm install  # If needed
npm run dev
```

## After Upgrading

Once you have Node 22+:

```bash
# Clean up old dependencies
rm -rf node_modules package-lock.json

# Reinstall with new Node version
npm install

# Verify everything works
npm run build

# Start dev server
npm run dev
```

## Verify Installation

```bash
# Check Node
node --version
# Should output: v22.x.x

# Check npm
npm --version
# Should be recent version

# Verify .nvmrc is recognized
cat .nvmrc
# Should show: 22

# If using nvm, verify it auto-uses the version
# (close and reopen terminal, then check node --version again)
```

## Troubleshooting

### Node upgraded but `npm run dev` still complains

```bash
# Clear caches
npm cache clean --force

# Verify your PATH
which node
which npm

# Both should be in the new location
# If not, you may have multiple Node installations
```

### Multiple Node Installations

If you have Node installed via multiple methods:

```bash
# Find all Node installations
which node
ls -la /usr/local/bin/node*
brew list --full-name | grep node

# Remove duplicate installations
# (or use your preferred package manager to uninstall the old version)
```

### Shell Doesn't Recognize nvm

If you installed nvm but it's not working:

```bash
# Add nvm to your shell profile
# For zsh (Mac default):
cat >> ~/.zshrc << 'EOF'
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"
EOF

# Reload shell
exec zsh
```

## Recommended Approach

For macOS, we recommend:

**Option 1** (Simplest): `brew install node@22`
- Fast, simple, integrates with macOS package management
- Just works without additional setup

**Option 2** (Most Flexible): `nvm`
- Easy to switch between Node versions
- Good if you work on multiple projects
- Slightly more setup but very powerful

## Next Steps

Once Node 22 is installed:

```bash
cd /Users/Cole/Documents/dev-agent

# Verify setup
node --version  # v22.x.x
npm --version

# Run dev server
npm run dev

# In another terminal, test:
curl http://localhost:3000/api/email
```

Then follow the testing guide in `NEXT_STEPS.md`!

---

**Need help?** Check your current Node version and OS, then follow the relevant option above.

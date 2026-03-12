# CONTRIBUTING.md

## Welcome! 👋

Thanks for your interest in contributing to AI Contract Guard!

## How to Contribute

### 1. Report Bugs
Found a bug? Create an issue with:
- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- Your environment (OS, Node version, Python version)

### 2. Suggest Features
Have an idea? Open an issue with:
- Feature description
- Use case/motivation
- Proposed implementation (if any)
- Examples

### 3. Submit Code Changes

#### Setup Development Environment
```bash
# As per INSTALLATION_GUIDE.md
./setup.sh  # macOS/Linux
setup.bat   # Windows
```

#### Create Feature Branch
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

#### Code Standards

**JavaScript/React:**
- Use ES6+ syntax
- ESLint compliant
- Prettier formatting
- Comments for complex logic
- Functional components in React

**Python:**
- PEP 8 compliant
- Type hints for functions
- Docstrings for classes/methods
- 4-space indentation

**SQL/Prisma:**
- Clear naming conventions
- Indexed foreign keys
- Constraints where applicable

#### Testing

```bash
# Frontend
cd frontend-react
npm test

# Backend
cd server-node
npm test

# Python
cd ai-engine-python
pytest
```

#### Commit Messages

Format:
```
type(scope): brief description

Longer explanation if needed.

Fixes #issues
```

Examples:
- `feat(upload): add drag-and-drop file upload`
- `fix(analyzer): correct risk scoring calculation`
- `docs(api): update endpoint documentation`
- `style(ui): improve risk panel colors`

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

#### Push and Create Pull Request
```bash
git push origin feature/your-feature-name
```

Then open PR with:
- Description of changes
- Related issues
- Testing notes
- Screenshots/GIFs for UI changes

### Code Review Process

1. At least one maintainer review required
2. All tests must pass
3. No merge conflicts
4. Documentation updated if needed

## Project Structure

```
frontend-react/     # React components and UI
server-node/        # Express API and database
ai-engine-python/   # FastAPI and AI analysis
dify-config/        # Dify workflow configs
docker/             # Docker configurations
docs/               # Documentation
```

## Development Workflow

### Frontend Changes
```bash
cd frontend-react
npm run dev        # Start dev server
npm run build      # Production build
npm test           # Run tests
npm lint           # Check linting
```

### Backend Changes
```bash
cd server-node
npm run dev                              # Dev with auto-reload
npx prisma studio                        # View database
npx prisma migrate dev --name migration  # Create migration
npm test                                 # Run tests
```

### Python Changes
```bash
cd ai-engine-python
source venv/bin/activate
python main.py        # Run dev server
pytest                # Run tests
black .               # Format code
pylint processors/    # Check linting
```

## Documentation Guidelines

1. **README**: High-level overview and quick start
2. **INSTALLATION_GUIDE**: Step-by-step setup
3. **API_DOCS**: API endpoint reference
4. **Code Comments**: Complex logic explanation
5. **Docstrings**: Function/class documentation

## Performance Guidelines

- Frontend: Optimize bundle size, lazy load components
- Backend: Use database indexes, implement caching
- Python: Optimize document processing, batch operations

## Security Guidelines

- Never commit `.env` files with real credentials
- Validate all file uploads
- Sanitize user input
- Use HTTPS in production
- Regular dependency updates

## Release Process

1. Update version in `package.json` and `setup.py`
2. Update `CHANGELOG.md`
3. Create git tag: `git tag v1.0.0`
4. Push tag: `git push origin v1.0.0`
5. Create GitHub Release with notes

## Getting Help

- **Issues**: Open a GitHub issue
- **Discussions**: Use GitHub Discussions
- **Email**: contact@contractguard.ai
- **Discord**: [Join our community](https://discord.gg/contractguard)

## Code of Conduct

Please note we have a code of conduct. By participating, you agree to:
- Be respectful and inclusive
- Accept constructive criticism
- Focus on what's best for the community
- Report unacceptable behavior

## Thank You! 🙏

Your contributions help make this project better for everyone!

---

**Remember**: The best way to contribute is to:
1. Start small
2. Ask questions
3. Be patient with reviews
4. Have fun! 🎉

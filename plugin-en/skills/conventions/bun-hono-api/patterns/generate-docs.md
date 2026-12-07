# Skill — Generate docs + a Bruno collection

Use this when the developer asks to generate documentation for a module.

**Trigger:** the developer sends the contents of the routes file and asks for docs.

---

## What to generate

From a routes file, generate **at the same time**:

1. `docs/resources/<module>.md` — documentation for the front end
2. `docs/bruno/<module>/<verb>-<entity>.bru` — one `.bru` file per endpoint

If the Bruno collection does not exist in the project yet, also generate:

3. `docs/bruno/bruno.json` — the collection manifest
4. `docs/bruno/environments/` — environment files (Development, Production)

---

## Bruno collection structure

```
docs/bruno/
├── bruno.json
├── environments/
│   ├── Development.bru
│   └── Production.bru
├── auth/
│   ├── folder.bru
│   └── login.bru
└── <module>/
    ├── folder.bru
    └── <verb>-<entity>.bru
```

---

## `bruno.json` — the collection manifest

Create this file at the collection root (`docs/bruno/bruno.json`). It must exist **only once** in the project:

```json
{
  "version": "1",
  "name": "My API",
  "type": "collection",
  "ignore": ["node_modules", ".git"]
}
```

---

## Environments (`environments/`)

### `environments/Development.bru`

```
vars {
  baseUrl: http://localhost:3000
  accessToken:
}

vars:secret [
  accessToken
]
```

### `environments/Production.bru`

```
vars {
  baseUrl: https://api.example.com
  accessToken:
}

vars:secret [
  accessToken
]
```

---

## `folder.bru` — folder metadata

Each resource folder needs a `folder.bru`:

```
meta {
  name: Users
}
```

---

## 1. Documentation file format (`docs/resources/<module>.md`)

```markdown
# <Module> API

Base path: `/<module>`

---

## <METHOD> /<path>

**Description:** One line describing what it does.

**Auth:** Required / Not required

### Path params
| Param | Type | Description |
|---|---|---|
| id | string (uuid) | Resource ID |

### Query params
| Param | Type | Required | Default | Description |
|---|---|---|---|---|
| page | number | no | 1 | Page |
| limit | number | no | 20 | Items per page |

### Request body
\`\`\`json
{
  "title": "string (min 3, max 255)",
  "content": "string"
}
\`\`\`

### Responses

**201 Created**
\`\`\`json
{
  "id": "uuid",
  "title": "string",
  "content": "string",
  "userId": "uuid",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
\`\`\`

**422 Unprocessable Entity**
\`\`\`json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [{ "field": "title", "message": "..." }]
  }
}
\`\`\`

**401 Unauthorized** *(if the route is protected)*
\`\`\`json
{
  "error": { "code": "UNAUTHORIZED", "message": "Unauthorized" }
}
\`\`\`

---
```

Repeat the section for each endpoint in the module.

---

## 2. Bruno file format (`.bru`)

Generate one `.bru` file per endpoint. Available sections (include only the ones that apply):

```
meta {
  name: <Verb> <Entity>
  type: http
  seq: <sequential number starting at 1>
}

<method> {
  url: {{baseUrl}}/<path>
  body: json        # none | json | text | xml | form-urlencoded
  auth: bearer      # none | bearer | basic
}

auth:bearer {
  token: {{accessToken}}
}

query {
  page: 1
  limit: 10
}

headers {
  Accept: application/json
  Content-Type: application/json
}

body:json {
  {
    "field": "value"
  }
}

script:post-response {
  if (res.body.accessToken) {
    bru.setEnvVar("accessToken", res.body.accessToken);
  }
}

tests {
  test("status 200", function() {
    expect(res.status).to.equal(200);
  });
}

docs {
  Endpoint description.
}
```

### Rules for `.bru` files

- Routes with `jwtAuthMiddleware` → `auth: bearer` + an `auth:bearer` block
- Public routes → `auth: none`, no `auth:bearer` block
- Endpoints without a body → `body: none`, no `body:json` block
- Endpoints without query params → omit the `query` block
- Dynamic path params → `{{baseUrl}}/users/{{userId}}`
- File name: `<verb>-<entity>.bru` (e.g. `create-post.bru`, `list-posts.bru`)
- Login endpoint → include a `script:post-response` that saves the token in the environment

### Verbs per HTTP method

| HTTP method | Verb in the file name |
|---|---|
| GET (list) | `list-<entity>` |
| GET (by id) | `get-<entity>` |
| POST | `create-<entity>` |
| PUT/PATCH | `update-<entity>` |
| DELETE | `delete-<entity>` |

---

## Complete `.bru` file examples

### `auth/login.bru`

```
meta {
  name: Login
  type: http
  seq: 1
}

post {
  url: {{baseUrl}}/auth/login
  body: json
  auth: none
}

headers {
  Accept: application/json
  Content-Type: application/json
}

body:json {
  {
    "email": "user@example.com",
    "password": "password123"
  }
}

script:post-response {
  if (res.body.accessToken) {
    bru.setEnvVar("accessToken", res.body.accessToken);
  }
}

docs {
  Authenticates the user and returns the access token.
  The token is saved automatically in the accessToken environment variable.
}
```

### `users/list-users.bru`

```
meta {
  name: List Users
  type: http
  seq: 1
}

get {
  url: {{baseUrl}}/users
  body: none
  auth: bearer
}

auth:bearer {
  token: {{accessToken}}
}

query {
  page: 1
  limit: 10
}

headers {
  Accept: application/json
}

docs {
  Returns a paginated list of users.
}
```

### `users/create-user.bru`

```
meta {
  name: Create User
  type: http
  seq: 3
}

post {
  url: {{baseUrl}}/users
  body: json
  auth: bearer
}

auth:bearer {
  token: {{accessToken}}
}

headers {
  Accept: application/json
  Content-Type: application/json
}

body:json {
  {
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}

docs {
  Creates a new user.
}
```

### `users/delete-user.bru`

```
meta {
  name: Delete User
  type: http
  seq: 5
}

delete {
  url: {{baseUrl}}/users/{{userId}}
  body: none
  auth: bearer
}

auth:bearer {
  token: {{accessToken}}
}

headers {
  Accept: application/json
}

docs {
  Removes a user by ID.
}
```

---

## Generation script (`scripts/generate-bruno.ts`)

When the developer asks to generate the collection programmatically, use this script as a base:

```ts
import * as fs from 'fs';
import * as path from 'path';

interface RouteInfo {
  method: string;
  path: string;
  name: string;
  description?: string;
  body?: object;
  queryParams?: { name: string; value: string }[];
  auth?: boolean;
}

interface BrunoOptions {
  collectionName: string;
  outputDir: string;
  baseUrl: string;
  authType?: 'bearer' | 'basic';
}

function generateBrunoCollection(routes: RouteInfo[], options: BrunoOptions): void {
  const { outputDir, collectionName } = options;

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // bruno.json
  const manifest = {
    version: '1',
    name: collectionName,
    type: 'collection',
    ignore: ['node_modules', '.git'],
  };
  fs.writeFileSync(path.join(outputDir, 'bruno.json'), JSON.stringify(manifest, null, 2));

  // environments
  generateEnvironments(outputDir);

  // requests grouped by resource
  const grouped = groupRoutesByResource(routes);

  for (const [resource, resourceRoutes] of Object.entries(grouped)) {
    const folderPath = path.join(outputDir, resource);
    if (!fs.existsSync(folderPath)) fs.mkdirSync(folderPath, { recursive: true });

    fs.writeFileSync(
      path.join(folderPath, 'folder.bru'),
      `meta {\n  name: ${capitalize(resource)}\n}\n`,
    );

    let seq = 1;
    for (const route of resourceRoutes) {
      const fileName = route.name.toLowerCase().replace(/\s+/g, '-');
      fs.writeFileSync(path.join(folderPath, `${fileName}.bru`), generateBruFile(route, seq++, options));
    }
  }
}

function generateBruFile(route: RouteInfo, seq: number, options: BrunoOptions): string {
  const lines: string[] = [];
  const method = route.method.toLowerCase();
  const urlPath = route.path.replace(/:(\w+)/g, '{{$1}}');
  const hasBody = ['post', 'put', 'patch'].includes(method) && route.body;

  lines.push('meta {');
  lines.push(`  name: ${route.name}`);
  lines.push('  type: http');
  lines.push(`  seq: ${seq}`);
  lines.push('}', '');

  lines.push(`${method} {`);
  lines.push(`  url: {{baseUrl}}${urlPath}`);
  lines.push(`  body: ${hasBody ? 'json' : 'none'}`);
  lines.push(`  auth: ${route.auth && options.authType ? options.authType : 'none'}`);
  lines.push('}', '');

  if (route.auth && options.authType === 'bearer') {
    lines.push('auth:bearer {');
    lines.push('  token: {{accessToken}}');
    lines.push('}', '');
  }

  if (route.queryParams?.length) {
    lines.push('query {');
    for (const p of route.queryParams) lines.push(`  ${p.name}: ${p.value}`);
    lines.push('}', '');
  }

  lines.push('headers {');
  lines.push('  Accept: application/json');
  if (hasBody) lines.push('  Content-Type: application/json');
  lines.push('}', '');

  if (hasBody) {
    lines.push('body:json {');
    lines.push(JSON.stringify(route.body, null, 2));
    lines.push('}', '');
  }

  if (route.description) {
    lines.push('docs {');
    lines.push(`  ${route.description}`);
    lines.push('}');
  }

  return lines.join('\n');
}

function generateEnvironments(outputDir: string): void {
  const envsDir = path.join(outputDir, 'environments');
  if (!fs.existsSync(envsDir)) fs.mkdirSync(envsDir, { recursive: true });

  const envs = [
    { name: 'Development', baseUrl: 'http://localhost:3000' },
    { name: 'Production',  baseUrl: 'https://api.example.com' },
  ];

  for (const env of envs) {
    const content = `vars {\n  baseUrl: ${env.baseUrl}\n  accessToken:\n}\n\nvars:secret [\n  accessToken\n]\n`;
    fs.writeFileSync(path.join(envsDir, `${env.name}.bru`), content);
  }
}

function groupRoutesByResource(routes: RouteInfo[]): Record<string, RouteInfo[]> {
  const groups: Record<string, RouteInfo[]> = {};
  for (const route of routes) {
    const resource = route.path.split('/').filter(Boolean)[0] ?? 'api';
    (groups[resource] ??= []).push(route);
  }
  return groups;
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
```

---

## Expected environment variables

| Variable | Description |
|---|---|
| `baseUrl` | The API base URL (e.g. `http://localhost:3000`) |
| `accessToken` | Access JWT — filled by the login script |

---

## Complete example — the `posts` module

### Input (routes file provided by the developer)
```ts
postsRouter.get('/', zValidator('query', listPostsQuerySchema), ...);              // public
postsRouter.get('/:id', ...);                                                      // public
postsRouter.post('/', jwtAuthMiddleware, zValidator('json', createPostSchema), ...); // protected
postsRouter.delete('/:id', jwtAuthMiddleware, ...);                                // protected
```

### Expected output

```
docs/bruno/bruno.json                     ← only if it does not exist yet
docs/bruno/environments/Development.bru   ← only if it does not exist yet
docs/bruno/environments/Production.bru    ← only if it does not exist yet
docs/bruno/posts/folder.bru
docs/bruno/posts/list-posts.bru
docs/bruno/posts/get-post.bru
docs/bruno/posts/create-post.bru
docs/bruno/posts/delete-post.bru
docs/resources/posts.md
```

---

## Delivery checklist

- [ ] `bruno.json` created at the collection root (if it does not exist)
- [ ] Development and Production environments (if they do not exist)
- [ ] `folder.bru` for each resource folder
- [ ] One `.bru` per endpoint with the right syntax
- [ ] Path params using `{{param}}` (e.g. `{{userId}}`)
- [ ] Query params in the `query` block (not in `params:query`)
- [ ] Auth configured correctly per route (bearer or none)
- [ ] Login endpoint with a `script:post-response` saving the token
- [ ] Markdown documentation generated in `docs/resources/`

# Pulse

Pulse is Makkan's internal forms and feedback frontend. Creators can build and publish forms, respondents can answer share-link forms, and creators can review and export responses.

## Run locally

### Requirements

- Node.js compatible with the Next.js version in `package-lock.json`.
- npm.
- Access to the Pulse API and a provisioned account for protected pages.

### Setup

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

On macOS or Linux, use `cp .env.example .env.local` for the copy step. Open [http://localhost:3000](http://localhost:3000).

`.env.local` is ignored by Git. Restart the dev server after changing these values because the API proxy is configured when Next.js starts.

| Variable | Purpose | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_USE_MOCK_API` | Use browser-local mock form and response data instead of the real form API. | `false` |
| `NEXT_PUBLIC_API_URL` | API path used by the browser. Keep the same-origin path for local development. | `/api/v1` |
| `API_PROXY_TARGET` | Server-side destination for `/api/v1/*` requests. Do not expose this as a `NEXT_PUBLIC_` variable. | `https://pulse-server-g89f.onrender.com` |

The checked-in `.env.example` targets the shared Pulse API. `NEXT_PUBLIC_USE_MOCK_API=true` switches form and response data to local mock data, but sign-in and current-user lookup still use the API. Protected pages therefore still need a provisioned account and reachable API.

## Common commands

```bash
npm run dev       # local development server
npm run lint      # ESLint
npm run build     # production build
npm run start     # serve a production build
```

There is currently no `test` script in `package.json`. Do not treat a successful lint or build as evidence that the user flows have been acceptance-tested.

## Main routes

| Route | Purpose |
| --- | --- |
| `/signin` | Sign in with a provisioned account. |
| `/forms` | Form list. |
| `/forms/new` | Choose a feedback, application, or poll template. |
| `/forms/new/scratch` | Start a blank form. |
| `/forms/{id}` | Edit a draft or view a published form. |
| `/forms/{id}/results` | Results for a specific form, including responses and exports. |
| `/f/{slug}` | Public respondent page for a published form. |
| `/admin` | API-backed user list and account creation. Existing role edits and project/API-key management are not available yet. |

Use `/forms/{id}/results` for real form results. `/results` is a static design/demo page with hard-coded sample values; it is not connected to a form or the API.

## How question rendering works

`QuestionRenderer` is shared by the public response page and the builder preview. It looks up the question type in `questionRegistry` and renders the matching input component. Each registered input receives the same typed props (`question`, current `value`, `onChange`, accessible label/description IDs, invalid state, and optional file upload callback).

The registry is typed as `Record<QuestionType, ComponentType<QuestionInputProps>>`. TypeScript therefore reports a missing renderer when a new `QuestionType` is added without a registry entry.

### Add a question type

1. Add the literal type to `QuestionType` in `src/types/form.ts`. Add any type-specific configuration and answer value shape there too.
2. Add a default question in `createQuestion` and a label in `QUESTION_TYPES` in `src/lib/form-defaults.ts`.
3. Create an input component under `src/components/questions/types/`. Accept `QuestionInputProps` from `src/components/questions/question-registry.tsx`; connect the input to the supplied accessible label and description IDs and call `onChange` with the correct value.
4. Register the component in `questionRegistry` in `src/components/questions/question-registry.tsx`.
5. Add the type to the builder picker and settings UI where needed (`src/components/builder/question-type-picker.tsx` and `src/components/builder/question-settings.tsx`).
6. Update `validateAnswer` and answer conversion in `src/lib/response-validation.ts` so invalid client answers are explained and valid values match the submit contract.
7. Update `questionFromApi` and `questionToApi` in `src/lib/api-mappers.ts`, then agree the matching server DTO/validation behavior with the backend owner. Client validation is for feedback; the API remains authoritative.
8. Add representative mock form data in `src/lib/mock-data.ts` and update result/answer formatting where the new value needs special display or export handling.
9. Verify the new type in the builder, live preview, public form, API round trip, validation, and results. Add automated tests when the project test setup is available.

## Project structure

```text
src/
  app/          Next.js routes, grouped into app, auth, and public areas
  components/   UI grouped by feature: builder, forms, questions, respondent, results, admin
  hooks/        Reusable client hooks
  lib/          API client, mocks, mappers, validation, templates, and formatting
  types/        Shared frontend TypeScript types
docs/           Design and demo documentation
public/         Static assets
```

## Demo preparation

Follow [the demo runbook](docs/demo-runbook.md). The local mock fixtures in `src/lib/mock-data.ts` include a draft feedback form with all five current question types, plus published sample forms with responses for results screens. Use a provisioned account for sign-in; do not put passwords or tokens in this repository.

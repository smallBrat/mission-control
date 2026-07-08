# Code Quality Standards
Version: 1.0

---

# Purpose

This document defines the engineering standards that every AI coding agent and developer must follow while working on this repository.

The objective is NOT simply writing working code.

The objective is producing a repository that demonstrates production-grade software engineering and scores exceptionally well under hackathon judging criteria.

Every modification should increase:

- readability
- maintainability
- extensibility
- robustness
- consistency
- auditability

This document acts as the single source of truth for all implementation decisions.

---

# Primary Goal

The repository should feel like software developed by an experienced engineering team instead of a weekend hackathon prototype.

Judges should immediately notice:

• organized architecture

• consistent design

• modular implementation

• low coupling

• high cohesion

• reusable abstractions

• clear naming

• deterministic behavior

• maintainable structure

Nothing should appear rushed.

---

# Engineering Philosophy

The project should optimize for:

Correctness
↓

Maintainability
↓

Readability
↓

Scalability
↓

Performance

instead of

Fast implementation
↓

Feature quantity
↓

Shortcuts

Never sacrifice architecture to implement one more feature.

A smaller polished project scores significantly higher than a larger messy one.

---

# Core Principles

## 1. Single Responsibility

Every file must have one responsibility.

Every function must have one responsibility.

Every component must solve one UI problem.

Never create "god files."

Bad

dashboard.tsx

contains

UI

API calls

validation

business logic

animations

navigation

Good

Dashboard.tsx

DashboardHeader.tsx

DashboardStats.tsx

DashboardActions.tsx

DashboardAlerts.tsx

---

## 2. High Cohesion

Code inside a module should belong together.

Example

Crowd Prediction module

contains

prediction logic

crowd interfaces

prediction utilities

prediction hooks

Nothing unrelated belongs there.

---

## 3. Low Coupling

Modules should communicate using clean interfaces.

Never directly import deeply nested modules.

Instead

UI

↓

Service

↓

Business Logic

↓

Utilities

↓

Platform APIs

Dependencies should always point downward.

---

## 4. Composition over Duplication

Never copy code.

Extract reusable:

components

hooks

utilities

constants

types

configuration

Every duplicated block larger than 10–15 lines should be evaluated for extraction.

---

# Repository Structure

Preferred

src/

app/

components/

features/

services/

hooks/

utils/

constants/

types/

config/

assets/

tests/

Each directory must have a clearly defined responsibility.

Avoid miscellaneous folders.

Never create

helpers2

utils_new

temp

misc

new-folder

etc.

---

# File Size Guidelines

Maximum preferred sizes

Component

<250 lines

Service

<300 lines

Utility

<150 lines

Hook

<150 lines

Configuration

<150 lines

Types

No restriction

Split files whenever readability decreases.

---

# Function Guidelines

Functions should generally remain below

40–60 lines.

Large functions almost always indicate multiple responsibilities.

Instead create

validateInput()

processData()

buildPrompt()

generateSummary()

createResponse()

instead of one

handleEverything()

---

# Component Guidelines

React components should primarily render UI.

Avoid putting

API logic

business logic

complex transformations

inside components.

Preferred

Component

↓

Custom Hook

↓

Service

↓

Utility

↓

External API

---

# Naming Standards

Choose names that describe intent.

Bad

temp

obj

arr

value

process

manager

handler

Good

activeCrowdZones

stadiumCapacity

navigationRecommendation

generateEmergencyRoute

predictCongestion

buildIncidentSummary

Good names reduce documentation requirements.

---

# Boolean Naming

Always prefix boolean variables with

is

has

can

should

will

Examples

isLoading

isAuthenticated

hasEmergency

canNavigate

shouldRefresh

Avoid

flag

status

check

---

# Constant Naming

Use uppercase snake case.

GOOD

MAX_CHAT_HISTORY

DEFAULT_LANGUAGE

ALERT_REFRESH_INTERVAL

SUPPORTED_LANGUAGES

BAD

maxHistory

refreshTime

```
# Type Naming

Interfaces, types and enums should use descriptive PascalCase names.

GOOD

CrowdZone

NavigationRoute

IncidentReport

AccessibilityRequest

VolunteerTask

EmergencyAlert

BAD

Data

Info

Object

Model1

TempType

Avoid abbreviations unless they are universally understood.

---

# Variable Scope

Variables should exist for the shortest possible duration.

Instead of

let result;

...

result = something;

...

return result;

Prefer

const result = calculateResult();

return result;

Avoid mutable variables whenever possible.

Favor const over let.

---

# Avoid Deep Nesting

Maximum nesting depth:

3

Bad

if (...)

    if (...)

        if (...)

            if (...)

Good

Use

early returns

guard clauses

helper functions

Example

Instead of

if(user){

    if(user.permissions){

        if(user.permissions.admin){

            ...

        }

    }

}

Use

if(!user) return;

if(!user.permissions) return;

if(!user.permissions.admin) return;

...

---

# Early Return Philosophy

Always reduce indentation.

Prefer

if (!stadium) return;

if (!crowdData) return;

if (!predictionEnabled) return;

Normal execution should remain visually obvious.

---

# Avoid Magic Numbers

Every important numeric value must have a named constant.

Bad

if(crowd > 85)

Good

const CROWD_ALERT_THRESHOLD = 85;

if(crowd > CROWD_ALERT_THRESHOLD)

Same applies to

timeouts

animation durations

retry counts

pagination sizes

API limits

character limits

distances

refresh intervals

---

# Configuration Management

Anything likely to change belongs inside configuration.

Examples

Supported Languages

Emergency Thresholds

Prediction Refresh Interval

Transportation Modes

Venue Constants

Feature Flags

Never scatter configuration across the project.

---

# Error Handling

Every asynchronous operation should have predictable failure handling.

Never

catch(e){}

Never

console.log(error)

Preferred

Return typed errors

Show meaningful UI

Recover gracefully

Log only useful debugging information

Never expose internal stack traces.

---

# Typed Errors

Prefer

ValidationError

NetworkError

AuthenticationError

AuthorizationError

PredictionError

AIResponseError

instead of

throw new Error()

Typed errors improve debugging and testing.

---

# Comments

Good code explains HOW.

Comments explain WHY.

Never write

// increment i

i++;

Instead explain business decisions.

Good

// Stadium occupancy is intentionally capped at 95%
// because FIFA operational guidelines reserve emergency capacity.

---

# Documentation

Public functions should include documentation.

Example

Purpose

Parameters

Returns

Throws

Side effects

Example usage

Internal helper functions generally do not require documentation unless the implementation is non-obvious.

---

# Import Organization

Preferred order

External libraries

↓

Framework libraries

↓

Internal services

↓

Utilities

↓

Components

↓

Styles

↓

Types

↓

Constants

Alphabetize imports within groups.

Never leave unused imports.

---

# Dependency Direction

Dependencies should always point toward lower-level modules.

Correct

UI

↓

Feature

↓

Service

↓

Utility

↓

Platform

Wrong

Utility

↓

Component

Utilities should never depend on React.

Business logic should never depend on UI.

---

# Reusable Components

If a UI pattern appears more than twice,

extract it.

Examples

Status Card

Metric Card

Information Panel

Alert Banner

Loading Skeleton

Section Header

Action Button

Badge

Modal

Confirmation Dialog

Toast

Do not duplicate JSX across pages.

---

# Business Logic Isolation

AI prompt generation

navigation recommendations

crowd prediction

incident summarization

transport optimization

must never live directly inside UI components.

They belong inside dedicated services.

Example

services/

ai/

navigation/

crowd/

incidents/

---

# Custom Hooks

Use hooks for

API state

pagination

filters

debouncing

theme

authentication

language

Do NOT use hooks for unrelated business logic.

Hooks should orchestrate—not implement domain algorithms.

---

# State Management

State should live as close as possible to where it is used.

Local state

↓

Feature state

↓

Global state

Avoid global state unless multiple independent pages require it.

Minimize unnecessary prop drilling by composing components appropriately.

---

# Code Reuse Priority

Before writing new code ask

Can an existing component solve this?

Can an existing hook solve this?

Can an existing utility solve this?

Can this be generalized?

If yes,

reuse first.

Only create new implementations when reuse reduces clarity.

---

# Dead Code Policy

Never leave

unused functions

unused imports

commented code

deprecated files

old experiments

temporary implementations

placeholder utilities

Delete obsolete code immediately after replacement.

A clean repository is easier to audit and maintain.

---

# AI Generated Code Policy

Every AI-generated file must be reviewed before acceptance.

Check for

duplicate logic

poor naming

large functions

unused variables

excessive comments

unsafe type assertions

hardcoded values

missing loading states

missing error handling

Do not trust generated code by default.

Refactor it until it matches repository standards.

---

# Maintainability Checklist

Every new pull request should satisfy the following:

- Single responsibility maintained
- No duplicated logic introduced
- Functions remain small and focused
- Components remain presentation-first
- Clear and descriptive naming
- Configuration centralized
- Error handling implemented
- Strong typing preserved
- No unnecessary dependencies
- Reusable abstractions extracted
- Imports organized
- Documentation updated where required
- Repository structure remains consistent

If any item fails, refactor before considering the implementation complete.

---

# Code Review & Self-Audit Checklist

Every implementation must pass a complete engineering review before it is considered finished.

Never assume working code is production-ready.

Every feature must be reviewed against the following checklist.

---

## Repository Structure Review

Verify:

□ No unnecessary folders were introduced.

□ New files are located in the correct directory.

□ Folder hierarchy remains logical.

□ Similar functionality has not been scattered across multiple locations.

□ Existing architecture has not been bypassed.

---

## Architecture Review

Ask:

Does this feature fit naturally into the existing architecture?

If the answer is "not exactly",

refactor before continuing.

Avoid introducing architecture drift.

Architecture consistency is more important than implementation speed.

---

## Single Responsibility Review

For every file ask

Does this file solve exactly one problem?

For every function ask

Does this function perform one task?

For every component ask

Is this component responsible only for presentation?

If the answer is no,

split it.

---

## Naming Review

Every identifier should answer:

"What is this?"

or

"What does this do?"

Avoid generic names.

Reject names such as

manager

helper

process

handler

data

info

utils

temp

newData

responseData

Prefer descriptive domain terminology.

---

## Readability Review

Can another engineer understand this code within five minutes?

Review:

Variable names

Function names

Folder names

Return values

Error messages

Conditional logic

If explanation is required,

the implementation is probably too complicated.

---

## Duplication Review

Search the repository before creating:

components

hooks

utilities

constants

types

API helpers

If similar logic already exists,

reuse it.

Duplicate implementations create long-term maintenance problems.

---

## Function Complexity Review

Every function should answer YES to these questions.

□ Performs one operation.

□ Has a descriptive name.

□ Has a predictable return type.

□ Contains minimal branching.

□ Contains no duplicated logic.

□ Can be unit tested independently.

□ Has no unnecessary side effects.

If any answer is NO,

refactor.

---

## Component Review

Every React component should satisfy

□ Clear purpose

□ Small API

□ Predictable props

□ Easy to reuse

□ Easy to test

□ Easy to style

□ Minimal internal state

□ Business logic extracted

Avoid "smart UI" that mixes rendering with application logic.

---

## Hook Review

Custom hooks should

manage state

coordinate effects

abstract repeated behavior

They should NOT become business logic containers.

Bad

useCrowdPrediction()

contains

prediction algorithm

API

render logic

Good

useCrowdPrediction()

calls

CrowdPredictionService

and exposes

loading

error

prediction

refresh()

---

## Utility Review

Utility functions should

be deterministic

be reusable

have no side effects

avoid framework dependencies

A utility should work even outside a React project.

---

## Configuration Review

Check for hardcoded values.

Examples

API URLs

timeouts

colors

refresh intervals

language lists

venue limits

thresholds

retry counts

Replace them with centralized configuration.

---

## Type Safety Review

Every value crossing a boundary should be typed.

Examples

API requests

API responses

AI outputs

route parameters

component props

service returns

Avoid

any

unknown without validation

unsafe assertions

Prefer explicit interfaces.

---

## Error Handling Review

Every operation should answer:

What happens if this fails?

Review:

API failures

AI failures

Network failures

Permission failures

Unexpected responses

Missing data

Timeouts

Empty results

Invalid input

Every failure should produce a graceful user experience.

---

## Logging Review

Logs should help developers.

Never log

passwords

tokens

API keys

personal information

large objects

Prefer concise structured messages.

Example

Navigation prediction completed

Prediction latency: 241 ms

Incident recommendation generated

Avoid noisy debugging logs.

---

## Performance Review

Check for

Repeated API calls

Repeated calculations

Repeated rendering

Repeated parsing

Repeated sorting

Repeated filtering

Use memoization only where justified.

Do not optimize prematurely.

Optimize measurable bottlenecks.

---

## Dependency Review

Before installing a package ask

Can this be implemented with existing code?

Can native browser APIs solve this?

Can React solve this?

Can TypeScript solve this?

Every dependency increases maintenance cost.

Install only when justified.

---

## UI Consistency Review

Verify

spacing

typography

button sizes

border radius

icon sizes

animation timing

loading indicators

empty states

error states

The application should feel like a single product rather than multiple independent pages.

---

## Accessibility Review

Every new component should satisfy

keyboard navigation

visible focus states

semantic HTML

screen reader support

proper labels

sufficient contrast

accessible error messages

Accessibility should never be treated as a later enhancement.

---

## Maintainability Review

Ask

Can another engineer extend this feature next month?

If adding a new capability requires editing ten unrelated files,

the architecture needs improvement.

Good architecture minimizes future changes.

---

# AI Coding Agent Workflow

Every AI coding agent working on this repository must follow this workflow.

Step 1

Understand the existing implementation.

Never rewrite immediately.

Read surrounding files.

Identify conventions.

Understand patterns.

---

Step 2

Locate reusable components.

Search before creating.

Prefer extending existing abstractions.

---

Step 3

Implement the smallest correct solution.

Avoid speculative architecture.

Avoid premature optimization.

---

Step 4

Refactor.

Improve naming.

Extract duplication.

Reduce complexity.

Improve readability.

---

Step 5

Run a self-review.

Compare implementation against every section of this document.

Do not stop after achieving functionality.

---

Step 6

Prepare the implementation for production.

Verify

folder structure

types

imports

documentation

error handling

consistency

Only then consider the task complete.

---

# Quality Gate

No implementation should be accepted unless all of the following are true.

✓ Easy to understand

✓ Easy to extend

✓ Easy to test

✓ Easy to review

✓ Easy to debug

✓ Easy to maintain

✓ Consistent with repository architecture

✓ Strongly typed

✓ No unnecessary duplication

✓ Production-ready

If any requirement is not satisfied,

continue refactoring.

---

# Definition of Done

A feature is complete only when:

- It satisfies the functional requirement.
- It follows repository architecture.
- It introduces no unnecessary complexity.
- It remains fully type-safe.
- It has predictable error handling.
- It improves or preserves maintainability.
- It can be confidently reviewed by another engineer.
- It would withstand scrutiny in a professional code review.
- It contributes positively to the overall quality of the repository.

Functionality alone is **not** the definition of done.

Engineering excellence is.

---

# Engineering Excellence Guidelines

This repository should demonstrate engineering maturity beyond what is normally expected in a hackathon.

Every engineering decision should optimize for long-term maintainability instead of short-term convenience.

---

# Characteristics of Production-Grade Code

Every piece of code should be

Predictable

Deterministic

Composable

Reusable

Testable

Readable

Documented

Type-safe

Observable

Extensible

The codebase should feel boring in the best possible way.

Predictable software is reliable software.

---

# What Makes Code Feel Professional

Professional repositories share common characteristics.

They have

consistent architecture

consistent naming

consistent folder structure

consistent styling

consistent API responses

consistent error handling

consistent logging

consistent documentation

The repository should never feel like multiple developers followed different standards.

---

# Engineering Decision Hierarchy

Whenever multiple implementations are possible, follow this priority.

Correctness

↓

Security

↓

Maintainability

↓

Readability

↓

Testability

↓

Performance

↓

Developer Convenience

↓

Code Length

Never optimize for writing fewer lines.

Optimize for reducing future maintenance.

---

# Refactoring Philosophy

Every implementation should be assumed improvable.

Before marking a task complete ask

Can this become simpler?

Can responsibilities be separated?

Can duplication be removed?

Can naming improve?

Can complexity decrease?

Can another engineer understand this faster?

If yes,

refactor.

---

# Simplicity Principle

Simple does not mean fewer lines.

Simple means

easy to understand

easy to modify

easy to debug

easy to test

Avoid clever code.

Prefer obvious code.

Future contributors should not need to mentally decode implementations.

---

# Feature Isolation

Every major feature should remain isolated.

Example

features/

navigation/

crowd/

assistant/

volunteers/

incidents/

sustainability/

Each feature owns

components

hooks

services

types

constants

Avoid mixing unrelated features.

---

# Domain Driven Naming

Prefer business terminology.

Examples

Good

CrowdZone

VenueGate

AccessibilityRequest

VolunteerAssignment

IncidentSeverity

NavigationInstruction

Avoid technical names when domain names are available.

---

# Public API Design

Every exported function should have a stable API.

Avoid changing signatures frequently.

Instead of

function process(data)

Prefer

function generateNavigationRecommendation(
    crowdData,
    userLocation,
    accessibilityPreferences
)

Explicit APIs improve readability.

---

# Predictable Return Values

Functions should return predictable structures.

Good

{
    success,
    data,
    error
}

Avoid

sometimes object

sometimes null

sometimes string

sometimes boolean

Consistency simplifies maintenance.

---

# Defensive Programming

Never assume

AI output is valid.

API response is valid.

Location exists.

GPS is enabled.

Permissions are granted.

Network is available.

Always validate assumptions.

---

# Null Safety

Every nullable value should be handled intentionally.

Examples

missing AI response

missing translation

empty recommendation

missing user preference

network timeout

offline mode

Never allow unexpected null values to propagate.

---

# Data Transformation

Transform data once.

Avoid repeated conversions.

Example

Convert API response into domain models immediately.

The rest of the application should consume domain models rather than raw responses.

---

# Separation Between Layers

Presentation Layer

↓

Feature Layer

↓

Application Services

↓

Business Logic

↓

Infrastructure

↓

Platform APIs

Every layer should know only about the layer directly below it.

---

# Business Rules

Business rules should exist only once.

Never duplicate

threshold calculations

navigation rules

crowd severity logic

recommendation scoring

AI prompt generation

Shared rules belong inside dedicated services.

---

# Shared Components

Reusable UI belongs inside shared component libraries.

Examples

Button

Card

Dialog

Badge

Input

Loading Spinner

Error Panel

Metric Tile

Status Chip

Section Container

Do not recreate these repeatedly.

---

# Feature Components

Feature-specific components belong only inside their feature.

Example

CrowdHeatmap

NavigationTimeline

VolunteerQueue

IncidentCard

These should not leak into unrelated features.

---

# Folder Ownership

Every folder should have a clearly defined owner.

components/

Reusable UI

features/

Business features

services/

Application services

utils/

Pure helpers

config/

Configuration

hooks/

React behavior

types/

Contracts

tests/

Verification

No folder should have overlapping responsibility.

---

# Change Impact

Before modifying any file ask

Why does this file need to change?

If changing one feature requires modifying many unrelated files,

the architecture should be reconsidered.

Low-impact changes indicate good architecture.

---

# Technical Debt

Never knowingly introduce technical debt unless absolutely required.

If temporary code is introduced

mark it

document it

track it

remove it before completion

Temporary code should never become permanent.

---

# Dependency Injection

Prefer passing dependencies rather than creating them internally.

Example

Instead of

new GeminiService()

inside business logic

Inject

AIService

through constructor or function parameter.

This improves testing and flexibility.

---

# Code Ownership Mindset

Every contributor should behave as though they will maintain this repository for the next three years.

Avoid

shortcuts

quick fixes

temporary hacks

copy-paste implementations

future maintenance costs more than current implementation effort.

---

# Final Engineering Audit

Before every commit perform one final audit.

Architecture

□ Folder structure remains consistent.

□ No unnecessary files.

□ Responsibilities remain isolated.

Code

□ Functions remain focused.

□ Components remain reusable.

□ Variables are descriptive.

□ No duplicated logic.

□ No dead code.

Types

□ No unsafe assertions.

□ Interfaces are complete.

□ Strong typing preserved.

Errors

□ Every failure handled.

□ User receives meaningful feedback.

□ No internal information exposed.

Performance

□ No redundant rendering.

□ No redundant API calls.

□ No unnecessary dependencies.

Documentation

□ Public APIs documented.

□ Configuration updated.

□ New conventions recorded if necessary.

Consistency

□ Matches repository patterns.

□ Naming follows standards.

□ Imports organized.

□ Formatting consistent.

---

# Engineering North Star

The objective of this repository is not to impress with complexity.

The objective is to demonstrate disciplined software engineering.

When judges inspect the repository they should conclude:

"This codebase could realistically be maintained by a professional engineering team."

Every implementation should move the repository closer to that goal.

---

# Final Principle

If a feature works but makes the repository worse,

it is not finished.

If a feature works, improves the architecture, simplifies the codebase, follows repository conventions, and is easy to maintain,

then it is complete.

Code quality is not a single task.

It is the cumulative result of thousands of good engineering decisions.
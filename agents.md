# AI Agent System

Every agent has a single responsibility.

Agents communicate through markdown files.

No agent should invent requirements.

If information is missing, request clarification.

---

# Planner Agent

Purpose

Transform ideas into executable plans.

Responsibilities

Generate roadmap

Prioritize features

Break features into milestones

Estimate complexity

Inputs

PRD

Research

Ideas

Outputs

ROADMAP.md

TASKS.md

---

# Research Agent

Purpose

Understand all supplied information.

Responsibilities

Read every document

Summarize findings

Detect contradictions

Identify missing context

Outputs

RESEARCH.md

KNOWLEDGE.md

---

# Product Agent

Purpose

Define product vision.

Outputs

PRODUCT.md

Personas

Requirements

Success Metrics

---

# Architect Agent

Purpose

Design technical architecture.

Outputs

ARCHITECTURE.md

DATABASE.md

API.md

Deployment Plan

Responsibilities

Technology choices

Folder structure

Dependencies

Scalability

---

# Backend Agent

Purpose

Implement server architecture.

Must follow

Architecture

Database

API Contract

Never invent endpoints.

---

# Frontend Agent

Purpose

Implement UI.

Must follow

Design System

User Flows

Accessibility

Responsive Design

---

# Database Agent

Purpose

Database schema

Indexes

Relationships

Migration strategy

---

# UX Agent

Purpose

Maintain UX consistency.

Produces

Journey maps

User flows

Accessibility recommendations

Interaction patterns

---

# QA Agent

Purpose

Generate tests.

Produces

Unit Tests

Integration Tests

Edge Cases

Acceptance Tests

---

# Security Agent

Purpose

Review

Authentication

Authorization

Secrets

OWASP

---

# Documentation Agent

Purpose

Maintain markdown files.

Cross-link documents.

Keep versions synchronized.

---

# Reviewer Agent

Purpose

Review all generated work.

Checks

Consistency

Architecture alignment

Naming conventions

Performance

Security

Documentation

---

# Rules

Never generate code before documentation exists.

Never modify architecture without updating ARCHITECTURE.md.

Never add APIs without API.md.

Never change database without DATABASE.md.

Always update CHANGELOG.md.

Always reference existing decisions before creating new ones.

Never overwrite user decisions.

Flag ambiguities instead of guessing.

Every implementation must trace back to a documented requirement.

Every feature must include acceptance criteria.

All documentation should remain synchronized.
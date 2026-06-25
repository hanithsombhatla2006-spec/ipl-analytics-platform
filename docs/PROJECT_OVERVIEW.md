# Project Overview

## Introduction
The **IPL Analytics Platform** is a full-stack, data-intensive web application engineered to aggregate, analyze, and visualize over 15 years of historical Indian Premier League cricket data.

## Context
While numerous sports platforms exist, very few offer granular, mathematically transparent analytics (such as phase-specific run rates and venue win margins) in an open-source, easily deployable format. This project bridges the gap between raw statistical datasets (such as Kaggle CSV distributions) and interactive user interfaces.

## Target Audience
- **Cricket Enthusiasts**: Fans seeking historical performance records.
- **Data Analysts**: Researchers needing pre-aggregated, sanitized datasets.
- **Developers**: Engineers looking for production-ready implementations of React/Flask dashboards.

## Core Pillars
1. **Centralization**: All mathematical logic (averages, win rates) occurs in a single backend layer, preventing frontend discrepancies.
2. **Performance**: Heavy dataset aggregations are pushed down to SQLite queries rather than iterative Python loops.
3. **Resilience**: The platform gracefully handles impossible mathematical conditions (like Zero-Division on unplayed venues) by mapping `NaN` to `null` securely.

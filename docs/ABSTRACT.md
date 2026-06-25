# Abstract

The advent of massive data collection in professional sports has created an urgent need for robust, performant visualization platforms. The **IPL Analytics Platform** presents a comprehensive solution to this challenge, focusing specifically on the Indian Premier League (IPL) cricket tournament. 

This project explores the architectural design and implementation of a decoupled web application using React (Frontend) and Flask (Backend). By parsing hundreds of thousands of ball-by-ball delivery records stored within a relational SQLite database, the system exposes a RESTful API capable of delivering complex statistical aggregations in under 500 milliseconds.

Key innovations in this implementation include a centralized analytics engine that strips business logic away from the presentation layer, guaranteeing mathematical parity across overview and detail screens. The platform successfully demonstrates how modern web technologies can be orchestrated to transform raw, static CSV datasets into interactive, responsive, and resilient analytical dashboards.

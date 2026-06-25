# User Flow

The application flow is designed to be highly intuitive, leveraging a persistent left-hand navigation sidebar that never unmounts, preserving the state of global filters.

## Navigation Flowchart

```mermaid
graph TD
    Home[Dashboard Overview] --> Nav{Persistent Sidebar}
    
    Nav --> Player[Player Analytics]
    Player --> PlayerSearch[Search Player]
    PlayerSearch --> PlayerProfile[View Career/Season Stats]
    
    Nav --> Teams[Team Analytics]
    Teams --> TeamSelect[Select Franchise]
    TeamSelect --> TeamH2H[Head-to-Head Comparisons]
    
    Nav --> Venues[Venue Analytics]
    Venues --> VenueList[Venue Aggregate Table]
    VenueList --> VenueSelect[Click Specific Stadium]
    VenueSelect --> VenueDetail[Phase Runs & Win Margins]
    VenueDetail --> BackButton[Return to Table]
    BackButton --> VenueList
    
    Nav --> Predict[Match Predictor]
    Predict --> InputForm[Select Teams, Venue, Toss]
    InputForm --> OutputProb[View Win Probabilities]
```

## User Experience Standards
- **Breadcrumbs**: Embedded into detail screens (like Venue Analytics) allowing rapid reversion to macro-tables without relying purely on browser Back buttons.
- **Hover Feedback**: All tables and charts explicitly highlight under hover states, enhancing accessibility.
- **Responsive Grids**: All Flex and Grid CSS containers dynamically wrap content on restricted viewports, shifting the Sidebar into a mobile-friendly bottom-bar overlay.

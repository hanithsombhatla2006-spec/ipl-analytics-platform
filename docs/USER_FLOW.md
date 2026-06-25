# User Flow Documentation

```mermaid
graph TD
    Home[Dashboard] --> Navigate{Navigation Sidebar}
    Navigate --> Players[Player Analytics]
    Navigate --> Teams[Team Analytics]
    Navigate --> Venues[Venue Analytics]
    Navigate --> Trends[Tournament Trends]
    
    Venues --> VenueList[View Venue Overview Table]
    VenueList --> ClickRow[Click Venue Row]
    ClickRow --> VenueDetail[View Venue Deep-Dive Charts]
    VenueDetail --> ClickBack[Back to Venues]
    ClickBack --> VenueList
```

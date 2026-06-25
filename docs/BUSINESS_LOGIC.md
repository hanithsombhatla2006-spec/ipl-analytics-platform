# Business Logic

The mathematical heart of the platform resides entirely within the Python backend, insulating the frontend from execution bottlenecks.

## 1. Division-By-Zero Handling
Cricket statistics are fundamentally reliant on division (e.g., Strike Rate, Economy, Averages). 
- **The Issue**: Querying a brand-new stadium with 0 matches results in a fatal `ZeroDivisionError` natively in Python.
- **The Logic**: Before resolving *any* average, the engine inspects the total denominator. If `denominator <= 0`, it intentionally circumvents the calculation, explicitly returning `null` to the frontend mapping wrapper.

## 2. Phase Run Dissection
Matches are categorically split into three distinct strategic phases: Powerplay (1-6), Middle Overs (7-15), and Death Overs (16-20).
- **The Logic**: The SQLAlchemy engine runs localized filter aggregations where `Delivery.over.between(1, 6)`. It dynamically calculates the aggregate sum across all matched fixtures, dividing by the fixture count to ascertain average tactical impact.

## 3. Cap Ranking Isolation
Identifying the leading Run Scorer (Orange Cap) and Wicket Taker (Purple Cap).
- **The Logic**: It is mathematically unsound to simply aggregate all runs. The logic actively filters out generic `extras` (like byes and leg-byes) ensuring only `batsman_runs` are credited. For bowlers, run-outs and retired-hurts are explicitly ignored in the dismissal filter. 

## 4. Chronological Winners
- **The Logic**: Often, seeded datasets have ID arrays that process out-of-order. If a user queries the "Winner of 2023", picking `MAX(match.id)` may result in a league-stage match. The logic specifically forces an `ORDER BY Match.date DESC` extraction per season to guarantee the actual Final is intercepted.

# Problem Statement

Cricket, particularly the Indian Premier League (IPL), generates an immense volume of statistical data every season. However, accessibility to actionable insights from this data remains restricted.

## The Core Issues

1. **Fragmented Logic**
   In many existing data visualization portals, mathematical logic is duplicated across multiple pages. This leads to data integrity issues where a "Venue Overview" might report an average first-innings score of 165, while the "Venue Details" page reports 162 due to differing `JOIN` conditions or logic paths.

2. **Poor Handling of Edge Cases**
   Raw sports datasets are notoriously imperfect. Stadiums with zero matches played, or bowlers with zero deliveries, frequently cause division-by-zero crashes. Many platforms resort to rendering `NaN` or `Infinity` directly to the end-user, degrading trust and usability.

3. **Inaccessible Granularity**
   While high-level statistics (Total Runs, Top Wicket-taker) are widely available, granular tactical data—such as runs scored specifically in the Death Overs (Overs 16-20) versus the Powerplay—are locked behind proprietary, paid platforms.

4. **Performance Bottlenecks**
   Iterating over 150,000+ ball-by-ball records using application-level code (e.g., Python `for` loops) scales poorly, resulting in multi-second load times that destroy the user experience of interactive dashboards.

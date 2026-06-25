from app import create_app

app = create_app()

with app.app_context():
    client = app.test_client()

    print("Fetching venue overview list...")
    list_res = client.get('/api/venues')
    if list_res.status_code != 200:
        print("FAILED to fetch venue list")
        exit(1)
    
    venues = list_res.json
    print(f"Fetched {len(venues)} venues.")

    if len(venues) == 0:
        print("No venues found to test.")
        exit(0)

    # Pick the top venue
    v = venues[0]
    name = v['name']
    
    print(f"Testing venue detail for {name}...")
    detail_res = client.get(f'/api/venues/{name}/stats')
    if detail_res.status_code != 200:
        print("FAILED to fetch venue detail")
        exit(1)
    
    detail = detail_res.json

    print("\n--- VALIDATION ---")
    keys_to_test = [
        'matches', 'bat_first_win_pct', 'chase_win_pct', 
        'avg_first_innings_score', 'avg_second_innings_score', 
        'highest_score', 'lowest_defended', 'avg_run_rate', 
        'boundary_frequency'
    ]

    passed = True
    for key in keys_to_test:
        list_val = v.get(key)
        det_val = detail.get(key)
        
        # Exact match or None match
        if list_val != det_val:
            print(f"[MISMATCH] {key}. Overview: {list_val}, Detail: {det_val}")
            passed = False
        else:
            print(f"[MATCH] {key} ({list_val})")

    if passed:
        print("\nSUCCESS: Venue Overview and Detail parity perfectly matched!")
    else:
        print("\nFAILURE: Mismatches found.")
        exit(1)

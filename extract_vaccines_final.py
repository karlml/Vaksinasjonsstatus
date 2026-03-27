import requests
import json
import html
import re
import os
import time

BASE_URL = "https://www.fhi.no"
MAIN_URL = "https://www.fhi.no/sm/smittevernrad-ved-reiser/reiserad/"

def get_country_links():
    try:
        response = requests.get(MAIN_URL)
        # Find the model JSON
        match = re.search(r':model=\'({.*?})\'', response.text)
        if not match:
            return []
        
        model_json_str = html.unescape(match.group(1))
        model_data = json.loads(model_json_str)
        
        country_links = []
        for continent in model_data.get('continentCountryList', []):
            for country in continent.get('countries', []):
                name = country.get('name')
                url = country.get('url')
                if name and url:
                    country_links.append((name, BASE_URL + url))
        return country_links
    except Exception as e:
        print(f"Error getting country links: {e}")
        return []

def clean_html(raw_html):
    # Remove HTML tags and entities
    clean = re.sub(r'<span class="sr-only">.*?</span>', '', raw_html)
    clean = re.sub(r'<.*?>', ' ', clean)
    clean = html.unescape(clean)
    return ' '.join(clean.split())

def extract_vaccines(url):
    try:
        response = requests.get(url)
        content = response.text
        
        results = {
            "anbefalt_alle": [],
            "anbefalt_mange": [],
            "individuell_risiko": [],
            "malaria": None,
            "spesielle_krav": []
        }
        
        # Extract recommendation sections
        h3_matches = re.finditer(r'<h3[^>]*>(.*?)</h3>\s*<ul class="vaccine-list">(.*?)</ul>', content, re.DOTALL)
        for match in h3_matches:
            header_text = clean_html(match.group(1)).lower()
            list_content = match.group(2)
            
            category = None
            if "anbefalt for alle" in header_text:
                category = "anbefalt_alle"
            elif "anbefalt for mange" in header_text:
                category = "anbefalt_mange"
            elif "individuell risiko" in header_text:
                category = "individuell_risiko"
            
            if category:
                items = re.findall(r'<a[^>]*>(.*?)</a>', list_content, re.DOTALL)
                results[category] = [clean_html(item) for item in items]
        
        # Malaria
        malaria_match = re.search(r'<h2[^>]*>.*?Malaria.*?</h2>.*?<div class="article--body[^>]*>(.*?)</div>', content, re.DOTALL)
        if malaria_match:
            results["malaria"] = clean_html(malaria_match.group(1))
            
        # Spesielle forhold
        spesielle_match = re.search(r'<h2[^>]*>.*?Spesielle forhold.*?</h2>.*?<div class="article--body[^>]*>(.*?)</div>', content, re.DOTALL)
        if spesielle_match:
            results["spesielle_krav"].append(clean_html(spesielle_match.group(1)))
            
        # Polio check
        polio_match = re.search(r'<h3[^>]*>.*?poliovaksinering.*?</h3>\s*<p>(.*?)</p>', content, re.DOTALL | re.IGNORECASE)
        if polio_match:
            results["spesielle_krav"].append("Poliovaksinering: " + clean_html(polio_match.group(1)))
            
        return results
    except Exception as e:
        print(f"Error extracting from {url}: {e}")
        return None

def run_extraction(target_countries=None):
    countries = get_country_links()
    print(f"Found {len(countries)} countries total.")
    
    results = {}
    if target_countries:
        countries_to_process = [c for c in countries if c[0] in target_countries]
    else:
        countries_to_process = countries

    for i, (name, url) in enumerate(countries_to_process):
        print(f"[{i+1}/{len(countries_to_process)}] Processing {name}...")
        data = extract_vaccines(url)
        if data:
            results[name] = data
        time.sleep(0.1) # Be polite to FHI servers
        
    return results

if __name__ == "__main__":
    # Run for all countries
    data = run_extraction()
    
    file_path = "vaccine_data.json"
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f"\nSuccessfully extracted data for {len(data)} countries.")
    print(f"Results saved to {file_path}")



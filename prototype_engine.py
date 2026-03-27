import json

def vaccine_engine(country_name, duration_weeks, conditions, activities, data):
    """
    country_name: str
    duration_weeks: int
    conditions: str ('turist', 'vfr' (visiting friends/relatives), 'enkelt' (backpacking))
    activities: list of str ('dyr', 'helsehjelp', 'skog', 'sex', 'student')
    data: the vaccine_data dict
    """
    
    if country_name not in data:
        return {"error": "Country not found"}
    
    country_data = data[country_name]
    recommendations = {
        "obligatorisk": [], # Always recommended ( Childhood boosters )
        "sterkt_anbefalt": [], # From 'anbefalt_mange' or triggered by high risk
        "vurderes": [], # Triggered by specific risks
        "malaria": country_data.get("malaria"),
        "spesielle_krav": country_data.get("spesielle_krav", [])
    }
    
    # 1. Childhood boosters (dTP-IPV, MMR)
    recommendations["obligatorisk"] = country_data.get("anbefalt_alle", [])
    
    # 2. Recommended for many (usually Hep A)
    # Most vaccines in 'anbefalt_mange' are recommended for any stay > 1 week
    if duration_weeks >= 1:
        recommendations["sterkt_anbefalt"].extend(country_data.get("anbefalt_mange", []))
    
    # 3. Handle Individual Risk Vaccines
    individual_risks = country_data.get("individuell_risiko", [])
    
    for vaccine in individual_risks:
        vac_lower = vaccine.lower()
        
        # Tyfoid (Tyf)
        if "tyf" in vac_lower:
            if duration_weeks > 2 or conditions in ['vfr', 'enkelt']:
                recommendations["sterkt_anbefalt"].append(vaccine)
            else:
                recommendations["vurderes"].append(vaccine)
                
        # Rabies (Rab)
        elif "rab" in vac_lower:
            if duration_weeks > 4 or 'dyr' in activities:
                recommendations["sterkt_anbefalt"].append(vaccine)
            else:
                recommendations["vurderes"].append(vaccine)
                
        # Hepatitt B (Hep B)
        elif "hep b" in vac_lower:
            if duration_weeks > 4 or 'helsehjelp' in activities or 'sex' in activities:
                recommendations["sterkt_anbefalt"].append(vaccine)
            else:
                recommendations["vurderes"].append(vaccine)
                
        # Japansk Encefalitt (Jap)
        elif "jap" in vac_lower:
            if duration_weeks > 4 and conditions in ['vfr', 'enkelt']:
                recommendations["sterkt_anbefalt"].append(vaccine)
            else:
                recommendations["vurderes"].append(vaccine)
                
        # TBE
        elif "tbe" in vac_lower:
            if 'skog' in activities:
                recommendations["sterkt_anbefalt"].append(vaccine)
            else:
                recommendations["vurderes"].append(vaccine)
                
        # Meningokokk (Men)
        elif "men " in vac_lower:
            if 'student' in activities:
                recommendations["sterkt_anbefalt"].append(vaccine)
            else:
                recommendations["vurderes"].append(vaccine)
        
        # General fallback for other individual risk vaccines
        else:
            if vaccine not in recommendations["sterkt_anbefalt"]:
                recommendations["vurderes"].append(vaccine)

    # Cleanup duplicates
    recommendations["sterkt_anbefalt"] = list(set(recommendations["sterkt_anbefalt"]))
    recommendations["vurderes"] = list(set(recommendations["vurderes"]))
    
    return recommendations

# --- Example Usage ---
if __name__ == "__main__":
    with open("vaccine_data.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    
    # Scenario: 5 weeks backpacking in Indonesia, plans to hike in forests
    res = vaccine_engine("Indonesia", 5, "enkelt", ["skog"], data)
    
    print("Anbefaling for Indonesia (5 uker, ryggsekktur, skogsvandring):")
    print(json.dumps(res, indent=2, ensure_ascii=False))

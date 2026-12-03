from typing import List
import re


COMPANY_DOMAINS = {
    "google": "google.com",
    "alphabet": "google.com",
    "microsoft": "microsoft.com",
    "msft": "microsoft.com",
    "amazon": "amazon.com",
    "amzn": "amazon.com",
    "meta": "meta.com",
    "facebook": "meta.com",
    "apple": "apple.com",
    "netflix": "netflix.com",
    "nflx": "netflix.com",
    "spotify": "spotify.com",
    "airbnb": "airbnb.com",
    "uber": "uber.com",
    "twitter": "x.com",
    "x": "x.com",
    "linkedin": "linkedin.com",
    "salesforce": "salesforce.com",
    "oracle": "oracle.com",
    "ibm": "ibm.com",
    "intel": "intel.com",
    "nvidia": "nvidia.com",
    "adobe": "adobe.com",
    "stripe": "stripe.com",
    "shopify": "shopify.com",
    "slack": "slack.com",
    "snap": "snap.com",
    "door dash": "doordash.com",
    "doordash": "doordash.com",
    "lyft": "lyft.com",
    "coinbase": "coinbase.com",
    "openai": "openai.com",
    "anthropic": "anthropic.com",
}

KNOWN_CAREERS_URLS = {
    "google": "https://careers.google.com/jobs/",
    "microsoft": "https://careers.microsoft.com/en-us/jobs",
    "amazon": "https://www.amazon.jobs/en/",
    "meta": "https://www.metacareers.com/jobs/",
    "facebook": "https://www.metacareers.com/jobs/",
    "apple": "https://jobs.apple.com/en-us/search",
    "netflix": "https://jobs.netflix.com/jobs",
    "spotify": "https://www.lifeatspotify.com/jobs",
    "airbnb": "https://careers.airbnb.com/",
    "uber": "https://www.ubercareers.com/list/",
    "twitter": "https://careers.twitter.com/en/work-for-twitter",
    "x": "https://careers.x.com/en/",
    "linkedin": "https://www.linkedin.com/careers",
    "salesforce": "https://www.salesforce.com/company/careers/",
    "oracle": "https://www.oracle.com/careers/",
    "ibm": "https://www.ibm.com/careers/",
    "intel": "https://www.intel.com/content/www/us/en/jobs/jobs-at-intel.html",
    "nvidia": "https://www.nvidianv.ai/careers",
    "adobe": "https://www.adobe.com/careers.html",
    "stripe": "https://stripe.com/jobs",
    "shopify": "https://www.shopify.com/careers",
    "slack": "https://slack.com/careers",
    "snap": "https://careers.snap.com/",
    "coinbase": "https://www.coinbase.com/careers",
    "openai": "https://openai.com/careers",
    "anthropic": "https://www.anthropic.com/careers",
}


def normalize_company_name(company: str) -> str:
    normalized = company.lower().strip()
    normalized = re.sub(r"[^a-z0-9\s]", "", normalized)
    normalized = re.sub(r"\s+", " ", normalized).strip()
    if normalized in COMPANY_DOMAINS:
        return normalized
    for key in COMPANY_DOMAINS:
        if key in normalized or normalized in key:
            return key
    return normalized.replace(" ", "")


def build_search_urls(company: str, role: str) -> List[str]:
    urls = []
    normalized = normalize_company_name(company)
    role_query = role.lower().replace(" ", "+")
    
    if normalized in KNOWN_CAREERS_URLS:
        urls.append(KNOWN_CAREERS_URLS[normalized])
    
    if normalized in COMPANY_DOMAINS:
        domain = COMPANY_DOMAINS[normalized]
        urls.append(f"https://{domain}/careers")
        urls.append(
            f"https://www.google.com/search?q=site:{domain}+careers+{role_query}"
        )
    
    urls.extend(
        [
            f"https://www.linkedin.com/jobs/search/?keywords={role_query}&company={normalized}",
            f"https://www.indeed.com/jobs?q={role_query}&company={normalized}",
            f"https://www.glassdoor.com/Job/{normalized.replace(' ', '-')}-jobs-SRCH_{normalized}.htm",
        ]
    )
    
    return urls

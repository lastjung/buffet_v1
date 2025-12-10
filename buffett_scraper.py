import requests
from bs4 import BeautifulSoup
from pypdf import PdfWriter
from io import BytesIO
from urllib.parse import urljoin
import sys

def download_and_merge_letters():
    # Target URL
    base_url = "https://www.berkshirehathaway.com/letters/letters.html"
    # Root URL for resolving relative links
    root_url = "https://www.berkshirehathaway.com/letters/"
    
    # Headers to mimic a browser (avoids some basic blocking)
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }

    print(f"Reading {base_url}...")
    
    try:
        response = requests.get(base_url, headers=headers)
        response.raise_for_status()
    except Exception as e:
        print(f"Error accessing website: {e}")
        return

    # Parse HTML to find links
    soup = BeautifulSoup(response.text, 'html.parser')
    links = soup.find_all('a')
    
    pdf_links = []
    
    # Extract all unique PDF links
    for link in links:
        href = link.get('href')
        if href and href.lower().endswith('.pdf'):
            full_url = urljoin(root_url, href)
            if full_url not in pdf_links:
                pdf_links.append(full_url)

    total_files = len(pdf_links)
    print(f"Found {total_files} PDF files.")

    if total_files == 0:
        print("No PDF files found. Exiting.")
        return

    # Initialize PDF Merger
    merger = PdfWriter()
    success_count = 0

    # Download and append each PDF
    for i, link in enumerate(pdf_links):
        print(f"[{i+1}/{total_files}] Downloading: {link}")
        try:
            r = requests.get(link, headers=headers)
            r.raise_for_status()
            
            # Use BytesIO to handle the file in memory without saving to disk first
            pdf_file = BytesIO(r.content)
            merger.append(pdf_file)
            success_count += 1
            
        except Exception as e:
            print(f"Failed to process {link}: {e}")

    # Write the final output
    output_filename = "buffet_letters_all.pdf"
    print(f"\nMerging {success_count} files into {output_filename}...")
    
    try:
        merger.write(output_filename)
        merger.close()
        print(f"Success! File saved as {output_filename}")
    except Exception as e:
        print(f"Error saving merged file: {e}")

if __name__ == "__main__":
    download_and_merge_letters()

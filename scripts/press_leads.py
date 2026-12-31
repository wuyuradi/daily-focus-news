"""Find same-day BBC leads with press thumbnails. No editorial clearance implied.
Run in the repository: python scripts/press_leads.py YYYY-MM-DD
"""
from photo_check import main
from email.utils import parsedate_to_datetime
from datetime import date
from zoneinfo import ZoneInfo
import sys
target=date.fromisoformat(sys.argv[1])
import urllib.request as u,xml.etree.ElementTree as et,concurrent.futures as cf,json
def read(k):
 try:
  root=et.fromstring(u.urlopen('https://feeds.bbci.co.uk/news/'+k+'/rss.xml',timeout=12).read())
  return [[k,i.findtext('title'),i.findtext('link').split('#')[0],i.findtext('pubDate'),i.find('{http://search.yahoo.com/mrss/}thumbnail').get('url')] for i in root.findall('.//item') if i.find('{http://search.yahoo.com/mrss/}thumbnail') is not None and parsedate_to_datetime(i.findtext('pubDate')).astimezone(ZoneInfo('Europe/London')).date()==target][:10]
 except Exception as e:
  print(k,str(e),file=sys.stderr);return []
with cf.ThreadPoolExecutor(4) as pool:
 leads={row[4]:row for row in sum(pool.map(read,['technology','uk','world','business']),[])}
for row in leads.values(): print(json.dumps(row,ensure_ascii=False))
sys.stdin=iter(leads)
sys.exit(main())

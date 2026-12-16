"""Run before committing itinerary updates. No third-party dependencies."""
import json,pathlib,datetime,re
p=pathlib.Path(__file__).resolve().parents[2]
def read(n):return json.loads((p/'assets'/'data'/f'{n}.json').read_text())
def ids(a):
 v=[x['id'] for x in a];assert len(v)==len(set(v)), 'Duplicate ID';return set(v)
i,h,t,k,v=[read(n) for n in ['itinerary','hotels','transport','packing','version']]
ids(i['days']);ls=ids(i['locations']);hs=ids(h['hotels']);ts=ids(t);ids(k);ids(h['stays'])
assert len(i['days'])==8
assert [d['date'] for d in i['days']]==[(datetime.date(2027,1,9)+datetime.timedelta(days=n)).isoformat() for n in range(8)]
events=[]
for d in i['days']:
 assert d['locationId'] in ls
 assert d['hotelId'] is None or d['hotelId'] in hs
 for e in d['events']:
  events.append(e)
  if 'transportId' in e:
   assert e['transportId'] in ts
   item=next(x for x in t if x['id']==e['transportId'])
   key='returnDate' if e.get('transportLeg')=='return' else 'date'
   assert item[key]==d['date']
ids(events)
nights=0
for s in h['stays']:
 assert s['hotelId'] in hs
 nights+=(datetime.date.fromisoformat(s['checkOut'])-datetime.date.fromisoformat(s['checkIn'])).days
assert nights==7
for x in t: assert x['status'] in ['booked','confirmed','pending','planned','onsite']
assert next(x for x in t if x['id']=='ropeway')['status']=='pending'
assert next(x for x in t if x['id']=='express')['status']=='booked'
assert next(x for x in t if x['id']=='ts133')['departure']=='12:45'
assert next(x for x in t if x['id']=='cruise')['status']=='onsite'
assert v['version'] in (p/'sw.js').read_text()
photos=read('photos')
sw=(p/'sw.js').read_text()
for key, photo in photos.items():
 assert key==photo['id']
 assert (p/photo['path']).is_file()
 assert photo['path'] in sw
 assert all(photo[field] for field in ['author','source'])
 if photo.get('localOnly'):
  assert '/local-preview/' in photo['path']
 else:
  assert photo['license'] and photo['licenseUrl']
for hotel in h['hotels']:
 assert not hotel.get('photoId') or hotel['photoId'] in photos
 assert all(ref in ts for ref in hotel.get('transportIds',[]))
 assert not hotel.get('addressOptions') or all(x['name'] and x['address'] and x['source'] for x in hotel['addressOptions'])
for day in i['days']: assert all(ref in photos for ref in day.get('photoIds',[]))
photo_slots=['ginzan']+[x['photoId'] for x in h['hotels'] if 'photoId' in x]
photo_slots += [stay['photoId'] for stay in h['stays'] if 'photoId' in stay]
photo_slots += [photo_id for day in i['days'] for photo_id in day.get('photoIds',[])]
assert len(photo_slots)==len(set(photo_slots)) and set(photo_slots)==set(photos)
assert len({photo['source'] for photo in photos.values()})==len(photos)
assert len({(p/photo['path']).read_bytes() for photo in photos.values()})==len(photos)
assert '417' in next(hotel['address'] for hotel in h['hotels'] if hotel['id']=='ginzan')
for id, departure, arrival, dep_zone, arr_zone in [
 ('flight-in','13:25','17:55','台灣','日本'),
 ('flight-out','18:50','22:30','日本','台灣'),
]:
 item=next(x for x in t if x['id']==id)
 assert (item['departure'],item['arrival'],item['departureZone'],item['arrivalZone'])==(departure,arrival,dep_zone,arr_zone)
for day in i['days']:
 guide=day['routeGuide']
 assert len(guide['steps'])>=3 and guide['sources']
 assert all(s['url'].startswith('https://') for s in guide['sources'])
 for step in guide['steps']:
  assert step['title'] and step['detail']
  if 'transportId' in step:
   item=next(x for x in t if x['id']==step['transportId'])
   field='returnDate' if step.get('transportLeg')=='return' else 'date'
   assert item[field]==day['date']
places=i['routeMapPlaces']
for key, place in places.items():
 assert place['name'] and place['query'], key
 assert 37.8 <= place['lat'] <= 38.8 and 140 <= place['lng'] <= 141.3, key
 assert place['coordinateSource'].startswith('https://'), key
for day in i['days']:
 route=day['routeMap']
 stops=route['stops']
 assert route['title'] and len(stops)>=2, day['id']
 if 'localStopCount' in route:
  start=route.get('localStopStart',0)
  assert 0 <= start and 2 <= route['localStopCount'] < len(stops), day['id']
  assert start + route['localStopCount'] <= len(stops), day['id']
 assert 'via' not in stops[0], day['id']
 used_places=[stop['place'] for stop in stops]
 assert len(set(used_places))>=2 and all(key in places for key in used_places), day['id']
 assert all(a!=b for a,b in zip(used_places,used_places[1:])), day['id']
 assert all(stop['hint'] for stop in stops), day['id']
 assert all(stop['via'] in {'walk','train','bus','shuttle','drive','ropeway'} for stop in stops[1:]), day['id']
files=re.search(r'const FILES=\[(.*?)\];',sw).group(1)
for path in re.findall(r"'([^']+)'",files): assert (p/path).exists(), path
print('PASS: JSON, unique IDs, dates, references, seven nights, confirmed overrides, photo links and licenses, offline assets, release version')

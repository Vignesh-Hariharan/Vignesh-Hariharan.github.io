"""Run python build_metrics.py /path/to/exported/marts > metrics.js (Python 3.9+).

Reads the public Olist project exports. Only aggregate state data goes to stdout.
Checks for this snapshot and supporting analyses are printed to stderr.
Source: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce
Derived data: https://creativecommons.org/licenses/by-nc-sa/4.0/
"""
import csv
import json
import sys
from collections import Counter, defaultdict
from datetime import date
from decimal import Decimal
from pathlib import Path
from statistics import mean

folder = Path(sys.argv[1])


def rows(table):
    with (folder / (table + ".csv")).open(encoding="utf-8-sig", newline="") as f:
        yield from csv.DictReader(f)


states = {c["customer_id"]: c["state"] for c in rows("dim_customers")}
locations = defaultdict(list)
buyers = defaultdict(list)
late = set()
for order in rows("fct_orders"):
    if order["order_status"] != "delivered":
        continue
    if order["is_late"] == "true":
        late.add(order["order_id"])
    locations[states[order["customer_id"]]].append(order)
    locations["BR"].append(order)
    buyers[order["customer_unique_id"]].append(order)


def summary(orders):
    valid = [o for o in orders if o["valid_delivery"] == "true"]
    complete = [o for o in orders if o["valid_lifecycle"] == "true"]
    return dict(orders=len(valid), late=sum(o["order_id"] in late for o in valid),
                timed=len(complete),
                handoff=round(mean(float(o["pre_carrier_hours"]) for o in complete)/24, 2),
                transit=round(mean(float(o["transit_hours"]) for o in complete)/24, 2))


report = {k: summary(v) for k, v in sorted(locations.items())}
assert len(locations["BR"]) == 96478 and len(report) == 28
assert report["BR"]["orders"] == 96470 and report["BR"]["late"] == len(late) == 6534

# Identify each buyer's earliest purchase among delivered orders before applying
# the date filter. Allow 90 full days after receipt for both groups.
eligible, repeats = Counter(), Counter()
for purchases in buyers.values():
    first = min(purchases, key=lambda o: (o["purchased_at"], o["order_id"]))
    received = first["delivered_to_customer_at"][:10]
    if first["valid_delivery"] != "true" or not "2017-01-01" <= received <= "2018-04-30":
        continue
    group = "late" if first["order_id"] in late else "on time"
    eligible[group] += 1
    if any(1 <= (date.fromisoformat(o["purchase_date"]) - date.fromisoformat(received)).days <= 90
           for o in purchases):
        repeats[group] += 1
print("Buyers and 90-day repeat buyers:", eligible, repeats, file=sys.stderr)

# Each seller-order pair counts once for service, each item once for GMV.
categories = {p["product_id"]: p["category_name"] for p in rows("dim_products")}
orders_by_seller = defaultdict(set)
sales = defaultdict(Counter)
gmv = Counter()
for item in rows("fct_order_items"):
    if item["order_status"] != "delivered":
        continue
    seller = item["seller_id"]
    price = Decimal(item["item_price"])
    sales[categories[item["product_id"]]][seller] += price
    gmv[seller] += price
    if item["valid_delivery"] == "true":
        orders_by_seller[seller].add(item["order_id"])
watch = [ids & late for ids in orders_by_seller.values()
         if len(ids) >= 5 and len(ids & late) / len(ids) > .15]
print("Watchlist sellers, distinct late orders:", len(watch), len(set().union(*watch)), file=sys.stderr)
assert len(gmv) == 2970 and sum(gmv.values()) == Decimal("13221498.11")
print("Top decile share:", sum(v for _, v in gmv.most_common(297)) / sum(gmv.values()), file=sys.stderr)
for category in sorted(sales, key=lambda k: sum(sales[k].values()), reverse=True)[:2]:
    amounts = sales[category].values()
    print(category, "largest seller share:", max(amounts) / sum(amounts), file=sys.stderr)
print("// Olist public data, CC BY-NC-SA 4.0. Rebuild with build_metrics.py.")
print("const deliveryMetrics = " + json.dumps(report, indent=2) + ";")

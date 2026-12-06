# Lab 4 — Spark analysis and gold modeling

**Time:** 40–50 minutes. **Goal:** explore the sales data and build the tables for reporting.

## Before you start

- Complete [Lab 3](../lab-3/README.md).
- Have [04-build-gold.ipynb](assets/04-build-gold.ipynb) from the workshop download ready.

Import it with the [notebook steps](../lab-3/README.md#import-and-run-a-notebook), attach `workshop_lakehouse` as the default lakehouse, and select **Run all**; it takes about a minute and a half. No new data or connection is needed.

## What the notebook does

1. Confirms `sales_silver` and `product_silver` exist.
2. Explores annual sales with a DataFrame and a Spark SQL temporary view.
3. Shows revenue and units by year, which you chart below.
4. Creates date, customer, and product dimensions and a sales fact table in `dbo`.
5. Validates unique keys, row counts, join completeness, and revenue.

**Gold** is the business-ready layer. In a **star schema**, the sales facts sit in the center and link to descriptive date, customer, and product tables:

| Table | One row per | Key |
| --- | --- | --- |
| `dim_date` | calendar day | integer `DateKey` (`yyyyMMdd`) |
| `dim_customer` | normalized name and email pair | SHA-256 `CustomerKey` |
| `dim_product` | exact item name | SHA-256 `ProductKey` |
| `fact_sales` | sales order line | `(SalesOrderNumber, SalesOrderLineNumber)` |

The hash keys are repeatable, each run rebuilds all four tables, and `dim_product` holds only the products that appear in the sales.

## Chart the result

The output of the first cell is a table of revenue and units by year. Under it, select **New chart** (the tab is named **Chart 2**), choose the bar chart **Sum of Revenue by Year**, then **Start editing** and check that **X-axis** is `Year` and **Y-axis** is `Revenue`. The chart is saved with the cell output.

![Notebook output with the Table tab, New chart highlighted, and a bar chart of Sum of Revenue by Year with its chart settings](images/chart.png)

## Query the gold tables

Open the lakehouse's **SQL analytics endpoint** (**Analyze data with** > **SQL analytics endpoint**; not a notebook cell), choose **New SQL query**, and run:

```sql
SELECT d.Year, SUM(f.Revenue) AS Revenue, SUM(f.Quantity) AS Units
FROM dbo.fact_sales AS f
JOIN dbo.dim_date AS d ON f.DateKey = d.DateKey
GROUP BY d.Year
ORDER BY d.Year;
```

Compare it with the notebook result. If a table is not listed, select **Sync metadata from the Lakehouse** on the **Home** tab.

## Checkpoint

- [ ] All four gold tables exist.
- [ ] `dim_customer` has **12,427** customers, `dim_product` has **130** sold products, and `dim_date` has **1,096** calendar days.
- [ ] `fact_sales` has **32,718** rows, and the fact-to-dimension orphan checks return **0**.
- [ ] Gold revenue is **20,928,022.4307**, equal to silver.
- [ ] Revenue by year is **3,863,120.2134**, **6,372,462.1414**, and **10,692,440.0759** for 2019, 2020, and 2021.
- [ ] I can explain why joining on unique dimension keys keeps the number of sales lines unchanged.

**Next:** [Lab 5](../lab-5/README.md).

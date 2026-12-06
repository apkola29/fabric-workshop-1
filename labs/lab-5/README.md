# Lab 5 — Semantic model and report

**Time:** 35–45 minutes. **Goal:** build a Direct Lake semantic model with measures on the gold tables, and a report on top of it.

## Before you start

- Complete [Lab 4](../lab-4/README.md): `dim_date`, `dim_customer`, `dim_product`, and `fact_sales` exist.
- Use an account that can create semantic models and reports in your workspace. This lab runs in the browser; Power BI Desktop is not required.

## 1. Create the model

1. In `workshop_lakehouse`, select **New semantic model** on the **Home** tab (not **New semantic view**). The window can take about 20 seconds to open.

   ![Lakehouse Home tab with New semantic model highlighted, next to New semantic view](images/new-semantic-model.png)
2. Name it `workshop_sales_model`. Under **dbo**, tick the boxes in front of `dim_customer`, `dim_date`, `dim_product`, and `fact_sales` (click the box, not the name), then select **Confirm**.

   ![New semantic model window with the name box, the four gold tables ticked under dbo, and the Confirm button](images/select-tables.png)

After about 30 seconds the model opens in **Editing** mode. The editor saves your changes automatically.

## 2. Add the relationships

The model starts with none. Select **Manage relationships** on the **Home** tab, then **New relationship**, and add the three below. For each one, pick the **From table** and click its column, pick the **To table** (the same column is selected for you), keep the defaults (**Many to one**, **Single**, active), and select **Save**.

| From table (many) | To table (one) |
| --- | --- |
| `fact_sales[DateKey]` | `dim_date[DateKey]` |
| `fact_sales[CustomerKey]` | `dim_customer[CustomerKey]` |
| `fact_sales[ProductKey]` | `dim_product[ProductKey]` |

![New relationship window joining fact_sales DateKey to dim_date DateKey, many to one with a single filter direction, and the Save button](images/new-relationship.png)

When all three exist, the model diagram looks like this:

![Model diagram with fact_sales joined to dim_date, dim_customer, and dim_product](images/model-view.png)

## 3. Prepare the model

1. Next to `dim_date`, select **More options** > **Mark as date table**, turn it **On**, choose `Date`, and select **Save**.

   ![dim_date More options menu with Mark as date table, and the pane with the switch turned on and the Date column chosen](images/mark-date-table.png)
2. Select `MonthName`. In **Properties**, expand **Advanced** and set **Sort by column** to `Month`.
3. Hide the six key columns so report authors do not see them: `DateKey`, `CustomerKey`, and `ProductKey` in `fact_sales`, and the same key in each dimension. Select the eye icon on each column, one at a time.

## 4. Add the measures

Select `fact_sales`, then **New measure** on the **Home** tab (under **Calculations** in a narrow window). Paste one line below into the formula bar and select **Commit** (the check mark). Repeat for each line.

![Home tab with New measure highlighted, and the formula bar holding Total Revenue = SUM(fact_sales[Revenue]) with the Commit check mark](images/new-measure.png)

```dax
Total Revenue = SUM(fact_sales[Revenue])
Total Units = SUM(fact_sales[Quantity])
Total Tax = SUM(fact_sales[Tax])
Order Count = DISTINCTCOUNT(fact_sales[SalesOrderNumber])
Average Order Revenue = DIVIDE([Total Revenue], [Order Count])
```

Revenue excludes tax. The sample has no cost or ship-date fields.

## 5. Build the report

1. In the workspace, select **More options** (...) next to `workshop_sales_model` > **Create report**. Select **Save this report**, name it `workshop_sales_report`, select **Save**, then switch **Viewing** to **Editing**.
2. Add these visuals. Select an empty part of the page before each one, select the visual in **Visualizations**, then tick its fields in the **Data** pane:
   - **Card**: `Total Revenue`
   - **Clustered bar chart**: `dim_product[Category]` and `Total Revenue`
   - **Line chart**: `dim_date[Date]` and `Total Revenue`
   - **Slicer**: `dim_date[Year]`
   - **Table**: `Year`, `Total Revenue`, `Total Units`, and `Order Count`
3. The year slicer is a range. Type 2020 in both **Start** and **End** and press Enter: every visual follows. Then select **Clear selections** in the slicer's header to return to 2019–2021.

With the full range selected, the report looks like this:

![The finished report: a revenue card, a bar chart by category, a line chart by date, a year slicer, and a table of revenue, units, and orders by year](images/report.png)

## Checkpoint

- [ ] The model has three active many-to-one relationships.
- [ ] The card shows **$20.9280224307M**, and the table's total row shows **$20,928,022.4307**.
- [ ] The table shows revenue of **3,863,120.2134**, **6,372,462.1414**, and **10,692,440.0759** for 2019–2021, and **12,525** orders in 2021.
- [ ] A year selection changes every visual.
- [ ] The model and report are saved.

**Next:** [Lab 6](../lab-6/README.md).

# Lab 5 — Semantic model and report

**Time:** 35–45 minutes. **Goal:** build a Direct Lake semantic model with measures on the gold tables, and a report on top of it.

## Before you start

- Complete [Lab 4](../lab-4/README.md): `dim_date`, `dim_customer`, `dim_product`, and `fact_sales` exist.
- Use an account that can create semantic models and reports in your workspace. This lab runs in the browser; Power BI Desktop is not required.

## 1. Create the model

1. In `workshop_lakehouse`, select **New semantic model** on the **Home** tab (not **New semantic view**). The window can take about 20 seconds to open.

   ![Lakehouse Home tab with New semantic model highlighted, next to New semantic view](images/new-semantic-model.png)
2. Name it as below. Under **dbo**, tick the boxes in front of `dim_customer`, `dim_date`, `dim_product`, and `fact_sales` (click the box, not the name), then select **Confirm**.

   ```text
   workshop_sales_model
   ```

   ![New semantic model window with the name box, the four gold tables ticked under dbo, and the Confirm button](images/select-tables.png)

After about 30 seconds the model opens in **Editing** mode. The editor saves your changes automatically.

This is a **Direct Lake on OneLake** model: it reads the Delta tables from OneLake directly, so there is no data copy to import, and a refresh only points the model at the latest table files (a few seconds).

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
3. Hide the six key columns. They only join tables, so report authors and the data agent should not see them. They are the columns ending in `Key`:

   | Table | Columns to hide |
   | --- | --- |
   | `fact_sales` | `DateKey`, `CustomerKey`, `ProductKey` |
   | `dim_date` | `DateKey` |
   | `dim_customer` | `CustomerKey` |
   | `dim_product` | `ProductKey` |

   Hide them all at once. In the **Data** pane, select one key column, hold **Ctrl** and select the other five (expand each table first), then in **Properties > General** switch **Is hidden** to **Yes**. Each of the six columns then shows a crossed-out eye icon. (You can also hide one column at a time with its eye icon, but wait for each icon to change before the next click.) A hidden column stays in the model and keeps its relationship; it only disappears from the report's field list.

## 4. Add the measures

A measure is a calculation that responds to the filters in a report, such as total revenue for the selected year. You add all five in one step with the **DAX query view**.

1. At the bottom of the model editor, select **DAX query view**.
2. Select everything in the editor (**Ctrl+A**) and paste the block below.
3. Select **Run**. The result row is your check: revenue `20,928,022.43`, units `32,718`, tax `1,674,241.85`, orders `16,459`, and average order revenue `1,271.52`.
4. Select **Update model with changes (5)**, then **Update model** in the confirmation window. The counter drops to 0 and the five measures appear under `fact_sales` in the **Data** pane.

```dax
DEFINE
    MEASURE fact_sales[Total Revenue] = SUM(fact_sales[Revenue])
    MEASURE fact_sales[Total Units] = SUM(fact_sales[Quantity])
    MEASURE fact_sales[Total Tax] = SUM(fact_sales[Tax])
    MEASURE fact_sales[Order Count] = DISTINCTCOUNT(fact_sales[SalesOrderNumber])
    MEASURE fact_sales[Average Order Revenue] = DIVIDE([Total Revenue], [Order Count])

EVALUATE
ROW(
    "Total Revenue", [Total Revenue],
    "Total Units", [Total Units],
    "Total Tax", [Total Tax],
    "Order Count", [Order Count],
    "Average Order Revenue", [Average Order Revenue]
)
```

![DAX query view with the pasted block, Run, Update model with changes (5), and the result row](images/dax-query-view.png)

Revenue excludes tax. The sample has no cost or ship-date fields. Prefer to add them one by one? Select `fact_sales`, then **New measure** on the **Home** tab, paste a single line such as `Total Revenue = SUM(fact_sales[Revenue])` into the formula bar, and select **Commit**.

## 5. Build the report

Build the report by hand (option A) or ask Copilot to build it (option B). Option B needs Copilot, so it follows the same capacity rules as Lab 6; option A works on any capacity. Both start the same way:

1. In the workspace, select **More options** (...) next to `workshop_sales_model` > **Create report**. Select **Save this report**, name it as below, select **Save**, then switch **Viewing** to **Editing**.

   ```text
   workshop_sales_report
   ```

### Option A: build it by hand

2. Add these visuals. Select an empty part of the page before each one, select the visual in **Visualizations**, then tick its fields in the **Data** pane:
   - **Card**: `Total Revenue`
   - **Clustered bar chart**: `dim_product[Category]` and `Total Revenue`
   - **Line chart**: `dim_date[Date]` and `Total Revenue`
   - **Slicer**: `dim_date[Year]`
   - **Table**: `Year`, `Total Revenue`, `Total Units`, and `Order Count`
3. The year slicer is a range. Type 2020 in both **Start** and **End** and press Enter: every visual follows. Then select **Clear selections** in the slicer's header to return to 2019–2021.

With the full range selected, the report looks like this:

![The finished report: a revenue card, a bar chart by category, a line chart by date, a year slicer, and a table of revenue, units, and orders by year](images/report.png)

### Option B: ask Copilot to build it

**Requirements:** the same as Lab 6 ([Lab 0, step 4](../lab-0/README.md#4-check-the-lab-6-requirements)): your workspace on a paid F2-or-higher (or P1-or-higher) capacity, or you assigned to a Fabric Copilot capacity, and the Copilot tenant settings turned on. A trial capacity does not work. You need edit access to the workspace.

Copilot builds report pages from the fields and **measures** already in the model, so do sections 1 to 4 first: the five measures are what it uses for its numbers, and the hidden keys keep it from offering them as fields.

2. In **Editing** mode, select **Copilot** in the ribbon to open the Copilot pane.
3. Paste this prompt and send it:

   ```text
   Create a sales overview page for workshop_sales_model. At the top, show cards for Total Revenue, Total Units, Order Count and Average Order Revenue. Below them add: a bar chart of Total Revenue by product Category, a line chart of Total Revenue by month, a column chart of Total Revenue by Year, and a table of the ten products with the highest Total Revenue. Add a slicer for Year. Give every visual a clear title.
   ```

4. Review the page. Check the card for Total Revenue against `20,928,022.43`, and make sure every visual has a title. If something is off, ask for a change in the pane, for example `Change the line chart to show Total Units`, or `Make the table show Category as well`.
5. Optional second request, to add a written summary: `Add a page that summarizes revenue by year and by category in a short narrative.`
6. Select **Save** when you are happy with the report.

Copilot's answers vary from run to run, so your page will not match the screenshot above exactly. If Copilot is not available to you, build the report with option A. A prompt-free shortcut is also available: in the workspace, select **More options** (...) next to `workshop_sales_model` > **Auto-create report**.

## If a refresh or a visual shows an error

If a visual cannot load, or the model reports an error during refresh, wait a minute and try again, for example by reloading the report. The model was just created or its tables were just rewritten, and it can take a short while to catch up. If the error stays, select **More options** (...) next to `workshop_sales_model` > **Refresh history** to see the message, and confirm that the four gold tables still exist in `workshop_lakehouse` (rerunning Lab 4 replaces them). A refresh does not copy data; it only re-reads the tables' metadata (see the Direct Lake note in section 1).

## Checkpoint

- [ ] The model has three active many-to-one relationships.
- [ ] The card shows **$20.9280224307M**, and (option A) the table's total row shows **$20,928,022.4307**. With Copilot (option B), the Total Revenue card shows about **$20.93M**.
- [ ] (Option A) The table shows revenue of **3,863,120.2134**, **6,372,462.1414**, and **10,692,440.0759** for 2019–2021, and **12,525** orders in 2021.
- [ ] A year selection changes every visual.
- [ ] The model and report are saved.

**Next:** [Lab 6](../lab-6/README.md).

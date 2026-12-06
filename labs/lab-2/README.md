# Lab 2 — Copy a file into a table with a pipeline

**Time:** 25–35 minutes. **Goal:** use a pipeline to copy `orders.csv` from a public URL straight into a lakehouse table.

## Before you start

- Complete [Lab 1](../lab-1/README.md) and use the same workspace and lakehouse.
- Open the [source file](https://raw.githubusercontent.com/MicrosoftLearning/dp-data/e8a49698a1325005ee928e50adce084cfb090131/orders.csv) in your browser. It should show CSV text starting with `SalesOrderID,OrderDate,...`, not a GitHub page.

The pipeline has one **Copy data** activity. The HTTP connection you create needs no credentials. The same [orders.csv](assets/orders.csv) is in your workshop download.

## 1. Create the pipeline

1. In your workspace choose **New item > Pipeline**. Replace the suggested name `Pipeline_1` with `ingest_workshop_files` and select **Create**.

   ![Screenshot of the New Pipeline dialog.](images/new-pipeline.png)

2. On the **Home** tab, open the **Copy data** list and choose **Add copy data activity** (the last item, not **Add copy job activity**).
3. On the **General** tab, set **Name** to `copy_orders`.

   ![Screenshot of the copy_orders activity and its General tab.](images/copy-activity.png)

## 2. Configure the source

Select the **Source** tab. Open the **Connection** list, choose **Browse all**, search for `http`, and select **Http**. Enter the Url and select **Connect**. Leave **Connection name** as it is; **Authentication kind** is already **Anonymous**.

| Setting | Value |
| --- | --- |
| Url | `https://raw.githubusercontent.com` |
| Authentication kind | **Anonymous** |

![Screenshot of the HTTP connection form.](images/connection.png)

Back on the **Source** tab, set:

| Setting | Value |
| --- | --- |
| Relative URL | `MicrosoftLearning/dp-data/e8a49698a1325005ee928e50adce084cfb090131/orders.csv` |
| File format | **DelimitedText** |

![Screenshot of the Source tab.](images/source.png)

Select the **Settings** button next to **File format** and check that **First row as header** is ticked (it is by default). Without it the columns would be named `Prop_0`, `Prop_1`, … and the header line would load as a data row. Select **OK**.

![Screenshot of the File format settings dialog with First row as header ticked.](images/source-format-settings.png)

## 3. Configure the destination

Select the **Destination** tab and set:

| Setting | Value |
| --- | --- |
| Connection | `workshop_lakehouse` (open the list, choose **Browse all**, then **OneLake catalog**; if several `workshop_lakehouse` rows appear, pick the one whose **Location** is your workspace) |
| Root folder | **Tables** |
| Table | select **+ New**, enter schema `dbo` and table `order_table`, then **Create** |
| Table action | **Overwrite** |

![Screenshot of the Destination tab.](images/destination.png)

**Overwrite** replaces the table's data and schema each time the pipeline runs, so you can run it again safely. The default, **Append**, adds another 542 rows on every run.

## 4. Run and check

Select **Save**, wait until it greys out, then select **Run**. The **Output** tab opens below the canvas: confirm `copy_orders` shows **Succeeded**.

![Screenshot of the Output tab showing Succeeded.](images/run.png)

In the lakehouse, refresh **Tables > dbo**. `order_table` is listed. Every column shows the **ABC** (text) icon: the pipeline copies the file as text, and Lab 3 converts the types.

![Screenshot of order_table under Tables.](images/table.png)

In the SQL analytics endpoint (lakehouse > **Analyze data with** > **SQL analytics endpoint**), run the query below. If `order_table` is not listed, select **Sync metadata from the Lakehouse** on the **Home** tab first.

```sql
SELECT COUNT_BIG(*) AS OrderLines FROM dbo.order_table;
```

The result must be **542**. Run the pipeline once more and repeat the query: it must still be **542**.

If your network blocks the public source, upload the bundled `orders.csv` to **Files** and load it as `dbo.order_table` the way you did in Lab 1, then continue.

## Checkpoint

- [ ] My pipeline has one **Copy data** activity with **First row as header** selected and **Table action** set to **Overwrite**.
- [ ] The `copy_orders` activity shows **Succeeded** on the **Output** tab.
- [ ] `dbo.order_table` contains **542** rows.

**Next:** [Lab 3](../lab-3/README.md).

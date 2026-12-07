# Lab 2 — Copy a file into a table with a pipeline

**Time:** 25–35 minutes. **Goal:** use a pipeline to copy `orders.csv` from a public URL straight into a lakehouse table.

## Before you start

- Complete [Lab 1](../lab-1/README.md) and use the same workspace and lakehouse.
- Open the [source file](https://raw.githubusercontent.com/MicrosoftLearning/dp-data/e8a49698a1325005ee928e50adce084cfb090131/orders.csv) in your browser. It should show CSV text starting with `SalesOrderID,OrderDate,...`, not a GitHub page.

The pipeline has one **Copy data** activity. The HTTP connection you create needs no credentials. If the pipeline gives you trouble, there is a fallback at the end of this lab.

## 1. Create the pipeline

1. In your workspace choose **New item > Pipeline**. Replace the suggested name `Pipeline_1` with the name below and select **Create**.

   ```text
   ingest_workshop_files
   ```

   ![Screenshot of the New Pipeline dialog.](images/new-pipeline.png)

2. On the **Home** tab, open the **Copy data** list and choose **Add copy data activity** (the last item, not **Add copy job activity**).
3. On the **General** tab, set **Name** to:

   ```text
   copy_orders
   ```

   ![Screenshot of the copy_orders activity and its General tab.](images/copy-activity.png)

## 2. Configure the source

Select the **Source** tab. Open the **Connection** list, choose **Browse all**, search for `http`, and select **Http**. Paste this **Url** first:

```text
https://raw.githubusercontent.com
```

Fabric then fills **Connection name** with the Url. Replace it with a name that carries your initials, such as `github_raw_ak`, and select **Connect**. **Authentication kind** is already **Anonymous**.

![Screenshot of the HTTP connection form.](images/connection.png)

The picture uses `github_raw_ak`; use your own initials. Connections belong to your account, not to your workspace, so initials keep yours easy to tell apart from a colleague's. Fabric lists yours in the **Connection** drop-down as the name plus your account alias, for example `github_raw_ak admin`. If you already made a connection for this Url, Fabric selects it and hides **Connection name**: select **Connect**.

Back on the **Source** tab, paste this into **Relative URL**:

```text
MicrosoftLearning/dp-data/e8a49698a1325005ee928e50adce084cfb090131/orders.csv
```

Then set **File format** to **DelimitedText**.

![Screenshot of the Source tab.](images/source.png)

Select the **Settings** button next to **File format** and check that **First row as header** is ticked (it is by default). Without it the columns would be named `Prop_0`, `Prop_1`, … and the header line would load as a data row. Select **OK**.

![Screenshot of the File format settings dialog with First row as header ticked.](images/source-format-settings.png)

## 3. Configure the destination

Select the **Destination** tab and set:

| Setting | Value |
| --- | --- |
| Connection | `workshop_lakehouse` (open the list, choose **Browse all**, then **OneLake catalog**; if several `workshop_lakehouse` rows appear, pick the one whose **Location** is your workspace) |
| Root folder | **Tables** |
| Table | select **+ New**, enter schema `dbo` and the table name below, then **Create** |
| Table action | **Overwrite** |

```text
orders
```

![Screenshot of the Destination tab.](images/destination.png)

**Overwrite** replaces the table's data and schema each time the pipeline runs, so you can run it again safely. The default, **Append**, adds another 542 rows on every run.

## 4. Run and check

Select **Save**, wait until it greys out, then select **Run**. The **Output** tab opens below the canvas: confirm `copy_orders` shows **Succeeded**.

![Screenshot of the Output tab showing Succeeded.](images/run.png)

In the lakehouse, refresh **Tables > dbo**. `orders` is listed. Every column shows the **ABC** (text) icon: the pipeline copies the file as text, and Lab 3 converts the types.

![Screenshot of the orders table under Tables.](images/table.png)

In the SQL analytics endpoint (lakehouse > **Analyze data with** > **SQL analytics endpoint**), run the query below. If `orders` is not listed, select **Sync metadata from the Lakehouse** on the **Home** tab first.

```sql
SELECT COUNT_BIG(*) AS OrderLines FROM dbo.orders;
```

You should see **542**. Run the pipeline once more and repeat the query; you should still see **542**.

## Fallback: load the file yourself

Use this only if your network blocks the public source or the pipeline keeps failing. Download [orders.csv](assets/orders.csv) (site: **Files for this lab**; GitHub: **Download raw file**). Then do what you did in Lab 1: upload it directly under **Files**, open its `...` menu, choose **Load to Tables > New table**, keep schema `dbo` and the suggested name `orders`, and select **Load**. Check that `dbo.orders` has **542** rows, then continue.

## Checkpoint

- [ ] My pipeline has one **Copy data** activity with **First row as header** selected and **Table action** set to **Overwrite**.
- [ ] The `copy_orders` activity shows **Succeeded** on the **Output** tab.
- [ ] `dbo.orders` contains **542** rows.

**Next:** [Lab 3](../lab-3/README.md).

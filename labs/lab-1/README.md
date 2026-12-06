# Lab 1 — Upload files and create tables

**Time:** 25–35 minutes. **Goal:** upload two CSV files and load them as tables.

## Before you start

- Complete the [Lab 0 checkpoint](../lab-0/README.md#checkpoint--ready-to-begin).
- Have [sales.csv](assets/sales.csv) and [products.csv](assets/products.csv) ready. They are in the `labs\lab-1\assets` folder of the workshop ZIP you extracted in Lab 0.

## 1. Upload the files

You upload the two CSV files from your computer into the **Files** section of `workshop_lakehouse`. **Files** holds raw files; **Tables**, in the next section, holds Delta tables.

1. In your `fabric-workshop` workspace, open `workshop_lakehouse`.
2. In the **Explorer** on the left, hover over **Files** (not **Tables**), select **More options** (`...`), then **Upload > Upload files**.

   ![Files menu with Upload expanded and Upload files available](images/upload-menu.png)
3. In the **Upload files** pane, select the box under the path `workshop_lakehouse/Files/` to open the file picker. Choose `sales.csv` and `products.csv`, select **Upload**, and wait for **Completed file upload**.
4. Select **Files** in the Explorer. Both files are listed directly under it. Do not create subfolders.

| Local file | Lakehouse destination |
| --- | --- |
| [sales.csv](assets/sales.csv) | `Files/sales.csv` |
| [products.csv](assets/products.csv) | `Files/products.csv` |

`sales.csv` is one file with all 2019–2021 sales. Lab 2 loads `orders.csv` with a pipeline.

## 2. Load the files as tables

1. In **Files**, open the `...` menu for `sales.csv` (or right-click it) and choose **Load to Tables > New table**.
2. Keep schema `dbo` and replace the suggested table name `sales` with `sales_table`.
3. Keep the comma separator and **Use header for column names** checked, then choose **Load**.
4. When the success notification appears, expand **Tables > dbo**, open `sales_table`, and check that the columns are named (`SalesOrderNumber`, `SalesOrderLineNumber`, `OrderDate`, and so on).
5. Repeat for `products.csv`, naming the table `product_table`.

![Load file to new table dialog showing schema dbo, column headers enabled, and a comma separator](images/csv-to-table.png)

The tables are Delta tables. The CSV files stay in **Files**; uploading a file does not create a table.

## 3. Query the tables

In the lakehouse, select **Analyze data with** (top right) > **SQL analytics endpoint**, then choose **New SQL query**. Run each query below on its own: paste it, choose **Run**, and compare the result.

![Lakehouse top right with Analyze data with open and SQL analytics endpoint highlighted](images/analyze-with.png)

```sql
SELECT 'sales_table' AS TableName, COUNT_BIG(*) AS TableRows FROM dbo.sales_table
UNION ALL
SELECT 'product_table', COUNT_BIG(*) FROM dbo.product_table;
```

![SQL query editor with New SQL query and Run highlighted, and the result rows sales_table 32718 and product_table 295](images/sql-query.png)

```sql
SELECT TOP (10) SalesOrderNumber, SalesOrderLineNumber, Item, Quantity
FROM dbo.sales_table
ORDER BY SalesOrderNumber, SalesOrderLineNumber;
```

If a table is not listed, select **Sync metadata from the Lakehouse** on the **Home** tab and run the query again.

## Checkpoint

- [ ] `sales.csv` and `products.csv` are directly under **Files**.
- [ ] `dbo.sales_table` has **32,718** rows and `dbo.product_table` has **295**.
- [ ] Both tables show named columns, such as `SalesOrderNumber` and `ProductID`.

**Next:** [Lab 2](../lab-2/README.md). If blocked, see [troubleshooting](../../TROUBLESHOOTING.md).

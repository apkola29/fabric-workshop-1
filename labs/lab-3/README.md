# Lab 3 — Clean bronze into silver with a notebook

**Time:** 35–45 minutes. **Goal:** use a supplied notebook to check the tables from Labs 1 and 2 and clean them into silver tables.

## Before you start

- Complete [Lab 2](../lab-2/README.md): `sales`, `products`, and `orders` exist under **Tables > dbo**.
- Download [03-process-sales.ipynb](assets/03-process-sales.ipynb) to your computer. On the workshop site, use **Files for this lab**. On GitHub, open the file and select **Download raw file** (the download icon).

## Import and run a notebook

These steps apply to both notebooks in this workshop (Labs 3 and 4).

1. In your workspace, select **Import > Notebook > From this computer**, then **Upload** in the **Import status** pane and choose the `.ipynb` file. Import it as a notebook, not as a lakehouse file.

   ![Notebook submenu with From this computer selected as the import option](images/notebook-import.png)
2. Select the notebook to open it. It is already named after the file.
3. Under **Data items**, select **Add data items > From OneLake catalog**. Pick the row named `workshop_lakehouse` whose **Location** is your workspace (`fabric-workshop-<initials>`) and select **Add**. It becomes the default lakehouse, shown with a pin icon.

   ![Notebook Explorer on the Data items tab with Add data items open and From OneLake catalog highlighted](images/add-data-items.png)

   ![OneLake catalog window with the workshop_lakehouse row in the fabric-workshop workspace and the Add button highlighted](images/onelake-catalog.png)
4. Leave the language as **PySpark** and the runtime as it is.
5. Select **Run all** on the **Home** tab; it takes about a minute. To read each output as it appears, run the cells one at a time instead. If you change the default lakehouse after the session starts, select **Stop session** and run again.

   ![Notebook Home tab with Run all and Stop session highlighted, and the last output line of the finished run](images/run-all.png)
6. Select **Stop session** when you finish or take a break.

## What this notebook does

**Bronze** is the data you loaded as tables in Labs 1 and 2. **Silver** is the same data, checked and cleaned. The notebook reads tables only, not the CSV files.

1. Checks that `sales`, `products`, and `orders` exist and have the expected row counts.
2. Writes `sales_silver`: trimmed names, lowercase email, typed dates and amounts, plus `Year`, `Month`, and `Revenue` (quantity × unit price, excluding tax).
3. Writes `products_silver` with typed columns, after checking that every product is complete and unique.
4. Writes `orders_silver` with typed columns and a `MonthStart` date. The Lab 2 pipeline loaded every `orders` column as text, so this step sets the types.

Rerunning replaces the silver tables. If a check fails, the message says which table to load or run again.

## Checkpoint

The notebook stops with an error if a check fails. When it finishes, you should see:

- [ ] The row counts by year: `{2019: 1201, 2020: 2733, 2021: 28784}`.
- [ ] `sales_silver` has **32,718** rows, and revenue excluding tax prints as `20928022.4307`; tax stays a separate field.
- [ ] `products_silver` has **295** rows.
- [ ] `orders_silver` has **542** rows.

**Next:** [Lab 4](../lab-4/README.md). [Troubleshooting](../../TROUBLESHOOTING.md).

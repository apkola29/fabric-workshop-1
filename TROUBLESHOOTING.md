# Troubleshooting and cleanup

## If a step does not work

| Symptom | Action |
| --- | --- |
| Cannot sign in, or **Start trial** is missing | Use a work or school account. Ask your Fabric administrator about trials and workspace creation. |
| Cannot create a lakehouse or pipeline | Check that the workspace is assigned to a trial or paid capacity. A Pro or PPU license alone has no Fabric compute. |
| `dbo` is missing | Create `workshop_lakehouse` with **Lakehouse schemas** ticked (Lab 0). |
| A notebook cannot find a table | Attach `workshop_lakehouse` as the default lakehouse, choose **Stop session**, and run again from the first cell. |
| A table is missing in the SQL analytics endpoint | Select **Sync metadata from the Lakehouse** on the **Home** tab and run the query again. |
| `sales` has 32,719 rows | **Use header for column names** was not ticked. Load the file again with it ticked. |
| Pipeline error 401, 403, or 404 | Use Lab 2's Relative URL exactly, including the commit id. |
| `orders` has 543 rows or `Prop_0` columns | **First row as header** was not ticked. Tick it in the source's **File format settings** and run the pipeline again. |
| `orders` has 1,084 rows | **Table action** is **Append**. Set it to **Overwrite** and run the pipeline again. |
| A notebook check fails | Read the message, check the tables from the earlier lab, and run the notebook again. |
| Spark is slow to start | Stop unused sessions and wait; a shared capacity can be busy. |
| A notebook fails on a Spark or Delta feature | The workspace may use an older runtime. In **Workspace settings > Data Engineering/Science > Spark settings > Environment**, set **Runtime version** to **2.0**, then stop the session and run again. |
| Cannot create a semantic model or report | Check your workspace role and Power BI permissions. |
| The Copilot button is missing or greyed out in the report, or Copilot cannot create the page | Copilot needs the same capacity and tenant settings as Lab 6 ([Lab 0, step 4](labs/lab-0/README.md#4-check-the-lab-6-requirements)), and you must be in **Editing** mode. Without them, build the report by hand (Lab 5, option A). |
| A report visual or the model shows an error during refresh | The model is **Direct Lake on OneLake**: it reads the Delta tables directly and a refresh only re-reads their metadata. Wait a minute and try again. If it persists, select **More options** next to the model > **Refresh history** to read the message, and confirm the four gold tables still exist (rerunning Lab 4 replaces them). |
| There is no data agent item | Check the requirements in [Lab 0, step 4](labs/lab-0/README.md#4-check-the-lab-6-requirements). Your workspace needs to be on a paid capacity, or you need to be assigned to a Fabric Copilot capacity, and your administrator must turn on the Copilot and Azure OpenAI tenant settings. A trial does not count as paid capacity. A changed setting can take up to an hour to apply. |
| The agent ignores my instructions | Check that the lines are in **Agent instructions** and saved (click the preview area under the box), wait a minute, choose **Clear chat**, and ask again. |

## Resume later

Reopen the same workspace and lakehouse and check the previous lab's checkpoint. Labs 3 and 4 overwrite only their own output tables, so you can run them again.

## Clean up when you finish

1. Choose **Stop session** in every open notebook.
2. Delete the workspace in **Workspace settings > General**, once you no longer need its contents.
3. Remove the HTTP connection you created in Lab 2 if nothing else uses it.
4. If you created a paid capacity, ask its owner to pause or delete it. Deleting a workspace does not stop capacity billing.

To keep your work after a trial, export it before the trial ends. See the [trial expiry guidance](https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial).

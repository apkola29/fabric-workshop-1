# Lab 6 — Data agent on the semantic model

**Time:** 30–40 minutes. **Goal:** create a data agent on `workshop_sales_model`, check its answers against expected values, and add instructions that tell it what your data does and does not contain.

## Before you start

- Complete [Lab 5](../lab-5/README.md): `workshop_sales_model` exists with its five measures.
- Meet the [data agent requirements from Lab 0, step 4](../lab-0/README.md#4-check-the-lab-6-requirements):
  - your workspace is on a **paid F2-or-higher (or P1-or-higher) capacity** (**Workspace settings > Workspace type** says **Fabric**), **or** you are assigned to a [Fabric Copilot capacity](https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-copilot-capacity) by its capacity administrator; a trial does not count as paid;
  - your administrator has enabled the Copilot and Azure OpenAI [data agent tenant settings](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings); a change can take up to an hour to apply.

## 1. Create the agent

1. In the workspace choose **New item**, type `data agent`, and select the **Data agent** tile (not **Operations agent**). Name it as below and select **Create**. Close the welcome window with **Skip for now**.

   ```text
   workshop_sales_agent
   ```

   ![New item pane filtered by data agent, with the Data agent tile highlighted](images/new-data-agent.png)
2. Select **Add a data source**. In the OneLake catalog, paste the name below into **Filter by keyword**, select the **Semantic model** row with that name (if several match, pick the one you own), and select **Add**.

   ```text
   workshop_sales_model
   ```

   ![OneLake catalog window filtered by workshop_sales_model, with the semantic model row and the Add button highlighted](images/add-data-source.png)
3. In the **Explorer** on the left (**Sources** tab), tick `workshop_sales_model`. This ticks all four tables. If a window about 25 tables opens, select **Continue with Standard**.

   ![Agent Explorer on the Sources tab with workshop_sales_model and its four tables ticked](images/select-model.png)

The agent answers by writing DAX against the model, so it uses your measures. Columns you hid in Lab 5, such as the keys, are not visible to it.

## 2. Ask and check

Ask each question in the chat; each answer takes about 10–20 seconds. To start a new chat, select **Clear chat** and confirm. To see the DAX behind an answer, select **1 step completed** under it, then the **Analyzed…** line, then **Show input**.

![Chat answer for orders in 2021, with 1 step completed expanded, the Analyzed line, and the DAX the agent ran](images/answer-and-dax.png)

Start with these three and compare each answer with the expected value. AI answers can vary, so ask each one twice.

| Question | Expected |
| --- | --- |
| What was revenue by year? | 2019: 3,863,120.21 · 2020: 6,372,462.14 · 2021: 10,692,440.08 |
| How many orders were placed in 2021? | 12,525 distinct orders, not the 28,784 order lines |
| Which five products generated the most revenue? | Road-150 Red, 48 (1,205,876.99) · Road-150 Red, 62 (1,202,298.72) · Road-150 Red, 52 (1,080,637.54) · Road-150 Red, 56 (1,055,589.65) · Road-150 Red, 44 (1,005,493.87) |

Then try these. The wording of an answer varies, so compare the numbers.

| Question | Expected |
| --- | --- |
| Which product category generated the most revenue? | Road Bikes (12,000,553.14) |
| Which product category generated the most revenue in 2021? | Mountain Bikes (4,316,816.93) |
| Which month had the highest revenue? | November 2021 (1,668,735.18) |
| How did revenue change from 2020 to 2021? | Up by 4,319,977.93, about 67.8% |
| What was the average revenue per order in 2021? | 853.69 |
| How many units were sold in 2020? | 2,733 |

Ask a few questions of your own as well. Here are the questions above in one block, to copy from:

```text
What was revenue by year?
How many orders were placed in 2021?
Which five products generated the most revenue?
Which product category generated the most revenue?
Which product category generated the most revenue in 2021?
Which month had the highest revenue?
How did revenue change from 2020 to 2021?
What was the average revenue per order in 2021?
How many units were sold in 2020?
```

## 3. Add instructions

The agent only knows what is in the model. When a question asks for something the model does not hold, it often answers anyway. In a new chat, ask these two questions, twice each:

| Question | Without instructions |
| --- | --- |
| What is our profit margin? | Often a made-up number, such as 92% (revenue minus tax treated as profit) |
| Which salesperson sold the most? | Often the name of a customer |

Instructions tell the agent what the data means and what it does not contain. Select **Agent instructions** on the ribbon (if you don't see it, look under **More items**), click in the box, press Ctrl+A, paste the lines below, and click the preview area under the box to save. The change takes effect within a minute. Then ask the two questions again, twice each: both answers should now say what is missing instead of giving a number or a name.

```text
Revenue is the Total Revenue measure: quantity times unit price, excluding tax.
The data covers 2019 to 2021. It has customers and products, but no cost, profit, salesperson, or shipping information.
If a question needs something the data does not have, say what is missing instead of estimating or substituting.
```

![Agent instructions tab with the Agent instructions ribbon button, the editor holding the three instruction lines, and the preview below it](images/agent-instructions.png)

## 4. Publish

Select **Publish**, leave the description empty, and select **Publish** again. A message confirms it. The **Draft** / **Published** list switches between your working copy and the published one. Sharing needs access to both the agent and the model; share only with the people who need it.

## Checkpoint

- [ ] The agent uses `workshop_sales_model` as its only data source.
- [ ] The revenue, order, and top-five answers match the expected values.
- [ ] At least two of the extra questions match their expected values.
- [ ] After the instructions, the profit-margin and salesperson answers say what is missing.
- [ ] I looked at the DAX behind at least one answer.
- [ ] The agent is published.

**Finish:** [clean up](../../TROUBLESHOOTING.md#clean-up-when-you-finish) your workspace and stop any sessions.

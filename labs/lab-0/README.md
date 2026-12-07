# Lab 0 — Prerequisites

**Time:** 15–25 minutes. **Goal:** sign in, create your workspace and lakehouse, and check the Lab 6 requirements.

## Before you start

- A current Edge or Chrome browser.
- A Microsoft **work or school account** with Fabric access, or eligibility for a Fabric trial.
- For Lab 6 only: a **paid** capacity (or a Fabric Copilot capacity you are assigned to) and Copilot settings that your administrator turns on. [Step 4](#4-check-the-lab-6-requirements) lists them; ask early, because a change can take up to an hour.

Nothing else to install: no Python, Power BI Desktop, or command-line tools. Each lab that needs a file tells you where to download it.

## 1. Sign in

1. Open [Microsoft Fabric](https://app.fabric.microsoft.com) and sign in with your work or school account.
2. If you already have an active Fabric trial or paid capacity, skip to [Create your workspace](#2-create-your-workspace).
3. Otherwise, open the profile menu in the upper-right corner and choose **Start trial**, then **Fabric and Power BI**. **Power BI only** does not include Fabric items such as a lakehouse. Review the terms and region, then select **Activate**.

![Profile menu with Start trial expanded to show Fabric and Power BI](images/start-trial.png)

![Fabric trial activation dialog with the capacity region and Activate button](images/activate-trial.png)

The [Fabric trial](https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial) lasts 60 days and covers Labs 0–5; Lab 6 needs a paid capacity or a Fabric Copilot capacity (see [step 4](#4-check-the-lab-6-requirements)). If **Start trial** is not available, ask your Fabric administrator for access to a trial or paid capacity.

## 2. Create your workspace

1. Select **Workspaces** (under the **...** menu if you do not see it), then **New workspace**.
2. Name it `fabric-workshop-<initials>`, with your own initials, for example `fabric-workshop-ak`. Workspace names must be unique in your organization, so each person or team member needs a different one; if Fabric says the name is taken, add a number. Wherever a lab says "your workspace", it means this one. The pictures show the name `fabric-workshop`.
3. Under **Workspace type**, keep **Fabric** for a paid capacity or select **Fabric Trial** for a trial. Check the capacity (choose one if the box is empty), then select **Apply**. The **Advanced** section is already open; selecting it closes it.

![Workspace creation form showing the Fabric and Fabric Trial options](images/workspace-type.png)

The picture shows the paid **Fabric** option. You can check the type later under **Workspace settings > Workspace type**: **Current workspace type** says **Fabric**, and **Details** shows the capacity. A Pro-only or PPU-only workspace has no Fabric compute.

## 3. Create your lakehouse

1. In the workspace, choose **New item** and type `lakehouse` in **Filter by keyword**. Select the tile named exactly **Lakehouse** (not the first tile), and name it:

   ```text
   workshop_lakehouse
   ```
2. Keep **Lakehouse schemas** checked and choose **Create**.
3. Confirm you can see **Files** and **Tables**, with `dbo` under **Tables**. Ignore **Context**, **SystemContext**, and the banners.

![New Lakehouse dialog showing workshop_lakehouse with Lakehouse schemas checked](images/new-lakehouse.png)

Use the same workspace and lakehouse throughout the workshop.

## 4. Check the Lab 6 requirements

Lab 6 creates a data agent. It works only when the requirements below are met, and most of them are tenant settings that only an administrator can change, so check them now. Labs 0–5 do not need them; without them, do Labs 0–5 and skip Lab 6.

| Requirement | How to check |
| --- | --- |
| Capacity for the agent, **either** (a) your workspace is on a **paid** capacity: Fabric F2 or higher, or Power BI Premium P1 or higher with Fabric enabled; **or** (b) you are a user of a [Fabric Copilot capacity](https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-copilot-capacity) (F2 or higher, in your tenant's home region) that its capacity administrator assigned you to. A trial capacity does not count as paid. | (a) **Workspace settings > Workspace type**: **Current workspace type** says **Fabric** (not **Fabric Trial**), and **Details** shows the capacity. (b) Ask the capacity administrator to add you, or a group you belong to, as a Copilot user in the [capacity settings](https://learn.microsoft.com/en-us/fabric/admin/capacity-settings). A user can be assigned to one Fabric Copilot capacity. Your workspace must still be on a Fabric capacity. |
| The tenant setting **Users can use Copilot and other features powered by Azure OpenAI** is on. | Ask your Fabric administrator. |
| The tenant setting **Capacities can be designated as Fabric Copilot capacities** is on. | Ask your Fabric administrator. |
| Only if your capacity's region is outside the US and the EU data boundary: **Data sent to Azure OpenAI can be processed outside your capacity's geographic region, compliance boundary, or national cloud instance** and **Data sent to Azure OpenAI can be stored outside your capacity's geographic region, compliance boundary, or national cloud instance** are both on. | Ask your Fabric administrator; the capacity's region is in its settings. |

Administrators find these under **OneLake catalog > Govern > Configurations > Tenant settings**. A change can take up to an hour to take effect. You also need read access to the data, which you have: you build the model in Lab 5. The full lists are in the [data agent prerequisites](https://learn.microsoft.com/en-us/fabric/data-science/how-to-create-data-agent#prerequisites) and the [data agent tenant settings](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings).

## Checkpoint — ready to begin

- [ ] I can sign in to Fabric.
- [ ] My workspace `fabric-workshop-<initials>` is assigned to an active trial or paid capacity.
- [ ] `workshop_lakehouse` has schemas enabled and shows **Files** and **Tables**.
- [ ] For Lab 6: my workspace is on a paid capacity (F2 or higher) or I am assigned to a Fabric Copilot capacity, and my administrator has confirmed the Copilot settings, or I will skip Lab 6.

If something is missing, see [troubleshooting](../../TROUBLESHOOTING.md).

**Next:** [Lab 1](../lab-1/README.md).

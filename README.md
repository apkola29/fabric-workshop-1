# Fabric Workshop

A hands-on introduction to Microsoft Fabric. Upload sample files, copy one more with a pipeline, turn them into a simple sales report with notebooks and a semantic model, then ask a data agent questions about it.

You can also follow the labs on the [workshop site](https://apkola29.github.io/fabric-workshop-1/), which shows the same content with pictures and a download list for each lab.

## Start here

Begin with Lab 0, then do Labs 1–6 in order, checking your results at each checkpoint. Labs 0–5 run on a Fabric trial or a paid capacity; Lab 6 needs a paid capacity (or a Fabric Copilot capacity you are assigned to) and administrator-enabled Copilot settings, which [Lab 0](labs/lab-0/README.md#4-check-the-lab-6-requirements) helps you check.

| Lab | Outcome | Time | Capacity |
| --- | --- | --- | --- |
| [Lab 0](labs/lab-0/README.md) | Prerequisites: sign in, create a workspace and a lakehouse, and check the Lab 6 requirements | 15–25 min | Trial or paid |
| [Lab 1](labs/lab-1/README.md) | Upload files and load them into Delta tables | 25–35 min | Trial or paid |
| [Lab 2](labs/lab-2/README.md) | Copy a file into a lakehouse table with a pipeline | 25–35 min | Trial or paid |
| [Lab 3](labs/lab-3/README.md) | Notebook: check the bronze tables and clean them into silver | 35–45 min | Trial or paid |
| [Lab 4](labs/lab-4/README.md) | Spark analysis and a gold star schema | 40–50 min | Trial or paid |
| [Lab 5](labs/lab-5/README.md) | Direct Lake semantic model, measures, and a report (built by hand or with Copilot) | 30–40 min | Trial or paid; Power BI authoring permissions (Copilot option: paid or Copilot capacity) |
| [Lab 6](labs/lab-6/README.md) | Data agent on the semantic model: ask questions, check the answers, and add instructions | 30–40 min | Paid capacity (F2 or higher) or a Fabric Copilot capacity, plus data agent settings |

Allow roughly 4 hours for Labs 0–6, excluding breaks. Times are guides, not deadlines.

## Names used in the labs

| Item | Name |
| --- | --- |
| Workspace | `fabric-workshop-<initials>`, with your own initials, for example `fabric-workshop-ak` |
| Schema-enabled lakehouse | `workshop_lakehouse` |
| Ingestion pipeline | `ingest_workshop_files` |
| HTTP connection (Lab 2) | `github_raw_<initials>`, for example `github_raw_ak` |
| Semantic model / report | `workshop_sales_model` / `workshop_sales_report` |
| Data agent | `workshop_sales_agent` |

Workspace and connection names must not clash with other people's in your organization, so they carry your initials. The other items live inside your own workspace and keep the plain names.

Each lab's `assets` folder holds the files and notebooks that lab uses; the lab tells you when to download them. The two CSV files go directly into the lakehouse's **Files** area, with no subfolders: `Files/sales.csv` and `Files/products.csv`.

## Capacity and cost

Labs 0–5 need an existing Fabric capacity or an eligible [60-day Fabric trial](https://learn.microsoft.com/en-us/fabric/fundamentals/fabric-trial). A Fabric Free or Power BI Pro/PPU license alone does not supply the compute.

Lab 6 (the data agent) needs either a workspace on a **paid F2-or-higher Fabric capacity or P1-or-higher Premium capacity** with Fabric enabled, or a place on a **Fabric Copilot capacity** (F2 or higher) that its capacity administrator assigned you to, plus the **Copilot and Azure OpenAI tenant settings** turned on by your administrator (outside the US and the EU data boundary, also the two settings that allow Azure OpenAI to process and store data outside the capacity's region). A trial does not count as paid capacity. [Lab 0, step 4](labs/lab-0/README.md#4-check-the-lab-6-requirements) lists what to check; see also the [data agent prerequisites](https://learn.microsoft.com/en-us/fabric/data-science/how-to-create-data-agent#prerequisites) and [tenant settings](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings).

Practice in a separate learning workspace with the sample data, and keep confidential data out of it. Ask your administrator before you change any tenant-wide setting.

## Getting unstuck and finishing

- [Troubleshooting, resuming, and cleanup](TROUBLESHOOTING.md)
- If you find an issue, reach out to your facilitator or the repo owner.

The sample data comes from Microsoft Learning. Credits and reuse terms are in [DATASETS.md](DATASETS.md) and [LICENSE](LICENSE).

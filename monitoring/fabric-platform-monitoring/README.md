> [!CAUTION]
> This solution accelerator is not an official Microsoft product! It is a solution accelerator, which can help you implement a monitoring solution within Fabric. As such there is no official support available and there is a risk that things might break.

# Introduction 

Fabric Platform Monitoring is a modular solution accelerator for administrators who need visibility into Microsoft Fabric operations. Its five independently installable modules collect capacity events, on-premises data gateway telemetry, activity events, workspace item lifecycle events, and tenant inventory.

Built on Fabric Real-Time Intelligence (RTI), the solution combines event-driven ingestion with scheduled API extraction. Data is stored in Eventhouse for analysis through real-time dashboards and Power BI reports. Collection frequency varies by module; not all information is available in real time.

Use the modules to investigate capacity utilization, monitor gateway health and execution, review platform activity and item changes, and compare tenant inventory snapshots over time. Install only the modules that address your monitoring needs.

## How the solution works

1. **Collect:** Eventstreams ingest event-driven sources, scheduled notebooks extract activity and inventory data through APIs, and PowerShell scripts collect telemetry from on-premises gateway machines.
2. **Store and process:** Eventhouse and module-specific KQL databases store and process monitoring data for analysis.
3. **Analyze:** Real-time dashboards and the Gateway Monitoring Power BI report help administrators investigate operational behavior and trends.
4. **Operate:** Configure event sources, credentials, collection schedules, and retention for the selected modules according to their catalog instructions.

Event-driven data becomes available as events are delivered and processed. API-based data becomes available after each scheduled extraction. Dashboard freshness therefore depends on the source and collection method.

The following architecture illustrates the collection, processing, storage, and visualization components.

![image](./Images/01_PlatformObservabilityArchitecture.png)

# Modules included with the Fabric Platform Monitoring 

| Module | Monitoring purpose | Data source and collection method | Setup considerations |
| --- | --- | --- | --- |
| Capacity Events | Investigate capacity utilization | Capacity events from the Real-Time Hub, ingested through an Eventstream | Configure the capacity event source using the module's catalog instructions. |
| Gateway Monitoring | Monitor gateway health, execution, and system counters | Telemetry collected by PowerShell scripts on on-premises gateway machines | Deploy and schedule the gateway scripts; virtual network data gateways are not supported. |
| Activity Events | Review Fabric activity and audit history | Activity events extracted through the API on a schedule | Configure API credentials and the extraction schedule. |
| Workspace Item Events | Track Fabric item creation, updates, and deletion | Tenant-wide item lifecycle events ingested into Eventhouse | Follow the catalog instructions to configure the event source. |
| Fabric Inventory | Inspect tenant metadata and compare snapshots | Tenant inventory extracted through APIs on a schedule | Configure API permissions, credentials, and inventory extraction schedules. |

Each module is installed separately through [Fabric Jumpstart](https://jumpstart.fabric.microsoft.com/). Open a Fabric notebook in the workspace where you want to deploy the module, run the corresponding installation command, and then follow the configuration instructions on the module's catalog page.

> [!CAUTION]
> The examples use `update_existing=True` to allow updates to existing deployed items. Updating or reinstalling a module can overwrite custom changes made to its deployed notebooks, policies, tables, functions, dashboards, or other managed items. Review and back up your customizations before running these commands against an existing installation.

## Capacity Events

Uses Capacity Events to provide capacity information in real time.

[View Capacity Events in the Fabric Jumpstart catalog](https://jumpstart.fabric.microsoft.com/catalog/fpm-capacity-events/).

```python
import fabric_jumpstart as jumpstart

jumpstart.install("fpm-capacity-events", update_existing=True)
```

## Gateway Monitoring

Receives On-Premises Data Gateway information in real time. This module requires a PowerShell script to be deployed on each gateway machine and does not support virtual network data gateways.

[View Gateway Monitoring in the Fabric Jumpstart catalog](https://jumpstart.fabric.microsoft.com/catalog/fpm-gateway-monitoring/).

```python
import fabric_jumpstart as jumpstart

jumpstart.install("fpm-gateway-monitoring", update_existing=True)
```

## Activity Events

Extracts and stores Fabric activity events in Eventhouse. The extraction can be scheduled as frequently as every two minutes; the recommended schedule listed below is every five minutes. Data freshness depends on the extraction schedule and source availability.

[View Activity Events in the Fabric Jumpstart catalog](https://jumpstart.fabric.microsoft.com/catalog/fpm-activity-events/).

```python
import fabric_jumpstart as jumpstart

jumpstart.install("fpm-activity-events", update_existing=True)
```

## Workspace Item Events

Captures tenant-wide Fabric item lifecycle events, including item creation, updates, and deletion, and stores them in Eventhouse for near-real-time analysis.

[View Workspace Item Events in the Fabric Jumpstart catalog](https://jumpstart.fabric.microsoft.com/catalog/fpm-workspace-item-events/).

```python
import fabric_jumpstart as jumpstart

jumpstart.install("fpm-workspace-item-events", update_existing=True)
```

## Fabric Inventory

Extracts tenant inventory information while retaining semi-structured details for Fabric items whose metadata can change over time.

[View Fabric Inventory in the Fabric Jumpstart catalog](https://jumpstart.fabric.microsoft.com/catalog/fpm-fabric-inventory/).

```python
import fabric_jumpstart as jumpstart

jumpstart.install("fpm-fabric-inventory", update_existing=True)
```

> [!CAUTION]
> At the moment the Capacity Events are in Public Preview. Any change to this event source will be reflected in the solution over time. Please update your solution if the Capacity Events source is updated.

# List of items used

The following list describes items used across the solution, not a deployment checklist for every module. The items deployed depend on the selected modules; consult each module's catalog page for its current contents. Notebook intervals below are recommended collection schedules.
- Eventstreams:
   - CapacityUtilizationEvents
      - For the RTH Capacity Events
   - GatewayMonitoringHeartbeat
      - To receive the gateway heartbeat
   - GatewayMonitoringReports
      - To receive the gateway reports
- Eventhouse:
   - Fabric Platform Monitoring
      - To process, store and query all the information ingested. It divides the information by module, creating a KQL DB for each of the modules.
- Notebooks:
   - Activity Events extraction notebook
      - Extract the Audit logs from the API and ingest them incrementally in the Eventhouse.
      - Recommended schedule: every 5 min.
   - Monitoring Extraction Refreshables:
      - Extract the refreshables from all the capacities and stores the last refresh incrementally.
      - Recommended schedule: every 5 min.
   - Monitoring Extraction Scanner:
      - Extract the full inventory with the Scanner API.
      - Creates the snapshot and loads incrementally.
      - Recommended schedule: every 120 min.
   - Monitoring Extraction Inventory:
      - Extracts the following information at tenant level:
         - Capacities
         - Apps
         - Domains
         - Tenant Settings
         - Workspace Delegated Settings
         - Capacity Delegated Settings
         - Domain Delegated Settings
         - Gateways and Members
         - Gateway Connections
         - Git Connections
      - Recommended schedule: every 30 min.
- Pipelines:
   - Pipelines orchestrate notebook execution. Configure their schedules according to the selected module's catalog instructions and the recommended intervals above.


The API extraction notebooks use [Semantic Link Labs](https://github.com/microsoft/semantic-link-labs) to interact with the APIs.

# Implementation guide 

## Full process overview 

Install the modules that you need from the [Fabric Jumpstart catalog](https://jumpstart.fabric.microsoft.com/). Each module deploys its own Fabric items and can be configured independently. The remaining steps depend on the selected modules:

- Install each selected module with its Fabric Jumpstart command.
- Complete the post-installation configuration described on the module's catalog page.
- Configure notebook or pipeline schedules where required.
- Configure the deployed real-time dashboards and reports.
- For Gateway Monitoring, deploy and configure the scripts on the gateway nodes.


## Requirements and estimated workloads 

Requirements depend on the selected modules. Use each module's catalog page as the setup checklist. The credentials and API permissions below apply to modules that perform API extraction; gateway administration and machine-level script setup apply to Gateway Monitoring, not every module.

- Service Principal - [How to Register an App in Microsoft Entra ID](https://learn.microsoft.com/entra/identity-platform/quickstart-register-app)
- An Entra ID Security Group with the Service Principal as Member
- An Azure Key Vault ([What is Azure Key Vault?](https://learn.microsoft.com/azure/key-vault/general/basic-concepts)) with the following secrets:
   - Tenant ID
   - App (Client) ID of the Service Principal
   - Secret of the Service Principal
- The user that is going to execute the scripts must have at least "Key Vault Secrets User" - [Provide access to Key Vault keys, certificates, and secrets with Azure role-based access control](https://learn.microsoft.com/azure/key-vault/general/rbac-guide?tabs=azure-cli)
- The Security Group of the service principal must have the following permissions in Fabric Tenant Settings:
   - [Service principals can use Fabric APIs](https://learn.microsoft.com/en-us/fabric/admin/tenant-settings-index#developer-settings)
   - [Service principals can access read-only admin APIs](https://learn.microsoft.com/en-us/fabric/admin/tenant-settings-index#admin-api-settings)
   - [Enhance admin APIs responses with detailed metadata](https://learn.microsoft.com/en-us/fabric/admin/tenant-settings-index#admin-api-settings)
   - [Enhance admin APIs responses with DAX and mashup expressions](https://learn.microsoft.com/en-us/fabric/admin/tenant-settings-index#admin-api-settings)
   - [Member Role over the workspace to use](https://learn.microsoft.com/en-us/fabric/fundamentals/roles-workspaces)
   - [Admin Role over the On-Premise Data Gateways to monitor](https://learn.microsoft.com/en-us/data-integration/gateway/manage-security-roles)
- Fabric Workspace with the Service Principal added to the Workspace. Add the Service Principal explicitly
- Microsoft Fabric Capacity of F8 or higher, recommended F16 (the capacity size needed will depend on the amount of logs sent and processed by the system)


## Install the Fabric modules

Create or select the Fabric workspace that will host the monitoring solution. In a Fabric notebook attached to that workspace, run the installation command shown above for each module that you want to deploy.

Fabric Jumpstart installs each module independently. After installation completes, open the module's catalog page and follow its setup instructions to configure credentials, event sources, schedules, and any other module-specific requirements.

## Script deployment and setup in the gateway nodes (Optional)

These are available scripts to retrieve and process logs from on-premises gateways. These scripts help in managing and processing logs. 

You can find the gateway scripts in the subfolder [/gateway/PowerShellScript](/monitoring/fabric-platform-monitoring/gateway/PowerShellScript)

Requirements:
- PowerShell 7+

### The setup-configuration 

First use the [Gateway Config Notebook](/monitoring/fabric-platform-monitoring/setup/Gateway%20Config.ipynb) to generate the configuration script for the PowerShell application.

Download the config.json created in the “Built-in Resources” of the notebook and create a folder "/configs/" in the scripts root folder and copy the JSON file.

![image](./Images/02_Notebook_Builtin_Resources_Example.png)

Execute the Setup-UpdateConfiguration Script. The script will first ask you whether you still need to install the necessary PowerShell Modules needed for Lakehouse connectivity (Az.Accounts, Az.Storage, DataGateway).  

Az.Accounts is a module that manages credentials and common configuration for all Azure modules. The Az.Storage module is a PowerShell module that provides cmdlets for managing and interacting with Azure Storage resources. The Data Gateway module is responsible for managing On-premises data gateway and also Power BI data sources. 

 More information about these modules and Az PowerShell can be found here: 

- [Install Azure PowerShell on Windows | Microsoft Learn ](https://learn.microsoft.com/en-us/powershell/azure/install-azps-windows?view=azps-11.6.0&tabs=powershell&pivots=windows-psgallery)
- [Sign in to Azure PowerShell interactively | Microsoft Learn ](https://learn.microsoft.com/en-us/powershell/azure/authenticate-interactive?view=azps-12.0.0)
- [az account | Microsoft Learn ](https://learn.microsoft.com/en-us/cli/azure/account?view=azure-cli-latest)
- [az storage | Microsoft Learn ](https://learn.microsoft.com/en-us/cli/azure/storage?view=azure-cli-latest)
- [PowerShell Cmdlets for On-premises data gateway management | Microsoft Learn](https://learn.microsoft.com/en-us/powershell/gateway/overview?view=datagateway-ps)
- [Use Azure service principals with Azure PowerShell | Microsoft Learn ](https://learn.microsoft.com/en-us/powershell/azure/create-azure-service-principal-azureps?view=azps-11.6.0)

Once the modules have been set, the script will automatically retrieve the Gateway ID and set up the connections to the Eventstream and Lakehouse.

### Run-GatewayHeartbeat Script:  

The heartbeat logs contain the status of a gateway.  The script will loop and send the logs to the Eventstream to be processed in Fabric. 

### Run-UploadGatewayLogs Script  

This is the main script that does the data movement from local to the service. In case of the Report files we can send the files to the Eventstream and Lakehouse. The log files are sent to the Lakehouse.

### Get-DataGatewayInfo

It will get the Gateway Node info, we can run this once per week or even lower rate.

### Schedule the Scripts

We can use the Task Scheduler in Windows to automate the script. You will fin a template of the Task Schedulers in the folder [\TaskSchedulers](/monitoring/fabric-platform-monitoring/gateway/TaskSchedulers)


## Power BI Gateway Report (Optional)

The report is deployed automatically with the solution, and the only action needed is to setup an user in the Semantic Model to connect to the KQL DB.

You will find the following pages.

### Gateways

Description of the gateway and the indicator if the heartbeat has been received in the last minute.

<img width="1543" alt="image" src="./Images/13%20-%20Report%20Gateway%20Information.png">

### Jobs

A summary of all jobs (Semantic Model refresh, Dataflow Gen1 refresh, Dataflow Gen2 and Paginated Reports) executed in the clusters.

You can filter by the date you want to look into, how many days you want to look back, the cluster name and the node name.

Selecting a Job in the list will allow you to do a "Drill through" to the Job Details.

<img width="1543" alt="image" src="./Images/14%20-%20Report%20Jobs.png">

### Job Details

The details of the job, where you can find:
- Summary of the queries related to the job
- How many queries has errors, if any
- Data source kinds summary
- Number of queries by node in the cluster for the job
- Service name related to the job (Power BI Datasets (Semantic Models), Power Query Online (Dataflows Gen2), Dataflows and Paginated Reports)
- Workspace ID and Item ID (Dataflows Gen1 don´t provide this information)
- Errors per query, in which node did it happen and the details of the error
- Summary of connections kind and the path
- Query details with the full information of the query

<img width="1508" alt="image" src="./Images/15%20-%20Report%20Job%20Details.png">


### Queries

General information of all queries that ran in the gateways

<img width="1418" alt="image" src="./Images/16%20-%20Report%20Queries.png">

### Running Jobs

Will show only the jobs that are running in the gateways. Selecting a job and going to the details will give you the information on the job and related queries.

<img width="1412" alt="image" src="./Images/17%20-%20Report%20Running%20Jobs.png">

### System Counters

Overview of the system counters report generated by the Gateways.

<img width="1406" alt="image" src="./Images/18%20-%20Report%20System%20Information.png">

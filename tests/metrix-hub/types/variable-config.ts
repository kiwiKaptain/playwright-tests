export interface VariableBasicInfo {
    variableName: string;
    newVariableName?: string;
    groupName?: string;
}

export interface VariableScaling {
    inputMin?: number;
    inputMax?: number;
    outputMin?: number;
    outputMax?: number;
    decimalPoints?: number;
}

export interface VariableHistorian {
    type?: string;
    time?: number;
}

// --- Base Shared Driver Fields ---
export interface BaseVariableDriverConfig {
    instanceName: string;
    connectionName: string;
    dataType: string;
}

// --- Protocol-Based Driver Configs (Modbus, IEC61850, OPC UA) ---
export interface ProtocolDriverConfig extends BaseVariableDriverConfig {
    driverName: "modbus" | "MODBUS" | "iec61850" |  "IEC61850" | "opc_ua" | "OPC_UA";
    objectType: string;
    address: string;
    priority?: string;
    writable?: string;
}

// --- Database-Based Driver Configs (MySQL, MSSQL, Postgres) ---
export interface BaseDatabaseDriverConfig extends BaseVariableDriverConfig {
    sourceType: string;
    tableName: string;
    procedure?: string;
    customQuery?: string;
    queryType: string;
    tagNameColumn: string;
    tagKey: string;
    tagValueColumn: string;
    timestampColumn: string;
    timestampFormat: string;
    customTimestampFormat: string;
    timestampTimeZone: string;
}

export interface MySQLDriverConfig extends BaseDatabaseDriverConfig {
    driverName: "mysql" | "MYSQL";
}

export interface SchemaDatabaseDriverConfig extends BaseDatabaseDriverConfig {
    driverName: "mssql" | "MSSQL" | "postgres" | "POSTGRES";
    schemaName: string;
}

export type VariableDriverConfig =
    ProtocolDriverConfig | MySQLDriverConfig | SchemaDatabaseDriverConfig;

export interface VariablePayload<
    TConfig extends VariableDriverConfig = VariableDriverConfig,
> {
    nodeName: string;
    basicInfo: VariableBasicInfo;
    config: TConfig;
    scaling?: VariableScaling;
    historian?: VariableHistorian;
    description?: string;
}

export interface XmlPropertyOption {
    Value: string;
}

export interface XmlDriverProperty {
    Name: string;
    Label: string;
    ValueType: "text" | "number" | "select" | string;
    Value?: string | number | boolean;
    Editable?: string | boolean;
    Required?: string | boolean;
    Min?: string | number;
    Max?: string | number;
    Unit?: string;
    Description?: string;
    ValidationRegex?: string;
    ValidationMessage?: string;
    Options?: {
        Option: XmlPropertyOption | XmlPropertyOption[];
    };
}

export interface XmlDriverGroup {
    Name: "Configuration" | "Scaling" | "Historian" | string;
    Label?: string;
    InsertAfter?: string;
    Property: XmlDriverProperty | XmlDriverProperty[];
}

export interface DriverXmlResponse {
    DriverSection: {
        Driver: string;
        ImportConfig?: Record<string, unknown>;
        Group: XmlDriverGroup | XmlDriverGroup[];
    };
}

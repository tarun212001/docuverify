package com.docuverify.ai;
import com.docuverify.model.enums.DocumentType;
public class SchemaLoader {

    public static String loadSchema(DocumentType type) {
        return switch (type) {
            case DRIVERS_LICENSE -> """
                {
                  "holder": {
                    "first_name": "string",
                    "middle_name": "string",
                    "last_name": "string",
                    "date_of_birth": "string (MM/DD/YYYY)",
                    "address": "string",
                    "city": "string",
                    "state": "string",
                    "zip": "string",
                    "sex": "string",
                    "height": "string",
                    "weight": "string",
                    "eye_color": "string",
                    "hair_color": "string"
                  },
                  "document": {
                    "license_number": "string",
                    "issue_date": "string",
                    "expiry_date": "string",
                    "issue_state": "string",
                    "document_discriminator": "string"
                  },
                  "license": {
                    "class": "string",
                    "restrictions": "string",
                    "endorsements": "string",
                    "organ_donor": "boolean"
                  }
                }
                """;

            case PASSPORT -> """
                {
                  "surname": "string",
                  "given_names": "string",
                  "nationality": "string",
                  "date_of_birth": "string (DD MMM YYYY)",
                  "sex": "string",
                  "place_of_birth": "string",
                  "issue_date": "string",
                  "expiry_date": "string",
                  "passport_number": "string",
                  "personal_number": "string",
                  "issuing_authority": "string",
                  "issuing_country": "string",
                  "mrz_line1": "string",
                  "mrz_line2": "string"
                }
                """;

            case STUDENT_ID -> """
                {
                  "institution": {
                    "name": "string",
                    "address": "string",
                    "city": "string",
                    "state": "string"
                  },
                  "student": {
                    "first_name": "string",
                    "last_name": "string",
                    "student_id": "string",
                    "date_of_birth": "string",
                    "photo_present": "boolean"
                  },
                  "academic": {
                    "program": "string",
                    "year": "string",
                    "issue_date": "string",
                    "expiry_date": "string",
                    "barcode": "string"
                  }
                }
                """;

            case POWER_OF_ATTORNEY -> """
                {
                  "vehicle": {
                    "make": "string",
                    "model": "string",
                    "year": "string",
                    "vin": "string",
                    "license_plate": "string",
                    "color": "string"
                  },
                  "grantor": {
                    "name": "string",
                    "address": "string",
                    "city": "string",
                    "state": "string",
                    "zip": "string",
                    "signature_present": "boolean"
                  },
                  "grantee": {
                    "name": "string",
                    "address": "string",
                    "relationship": "string"
                  },
                  "certification": {
                    "date_signed": "string",
                    "notary_name": "string",
                    "notary_commission_expiry": "string"
                  }
                }
                """;

            default -> "{}";
        };
    }

    private SchemaLoader() {}
}

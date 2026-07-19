import { PdfxThemeProvider, usePdfxTheme } from "@/lib/pdfx-theme-context";
import { Document, Page, View } from "@react-pdf/renderer";
import React from "react";
import { PdfImage } from "../pdf-image/pdfx-pdf-image";
import { format } from "date-fns";
import { Text } from "../text/pdfx-text";
import { Divider } from "../divider/pdfx-divider";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../table/pdfx-table";
import { PageFooter } from "../page-footer/pdfx-page-footer";

interface InstallmentScheduleItem {
  InstallmentNumber: number;
  DueDate: string;
  Amount?: number;
  ExpectedAmount?: number;
  Status: string;
}

export interface InvoiceProps {
  title: string;
  logo: string;
  invoiceNumber: string;
  invDate: Date | string;
  customer: {
    name: string;
    phone: string;
    cnic: string;
    address: string;
  };
  createdBy: string;
  items: any[];
  totalAmount: number;
  remaining: number | string;
  installment?: {
    // installmentCount: number;
    installmentAmount?: number | null;
    advancePaid: number;
    remaining?: number;
    schedule?: InstallmentScheduleItem[];
  };
  guarantor?: {
    name: string;
    phone: string;
    cnic: string;
    address: string;
    relation: string;
  };
  schedule?: InstallmentScheduleItem[];
}

const Invoice: React.FC<InvoiceProps> = ({
  title,
  logo,
  invoiceNumber,
  invDate,
  createdBy,
  items,
  totalAmount,
  customer,
  remaining,
  guarantor,
  installment,
  schedule = [],
}) => {
  console.log("🚀 ~ Invoice ~ schedule:", schedule);
  const theme = usePdfxTheme();
  return (
    <PdfxThemeProvider theme={theme}>
      <Document title={title}>
        <Page
          size={"A4"}
          style={{ paddingHorizontal: "40px", paddingVertical: "50px" }}
        >
          <View
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "20px",
            }}
          >
            <PdfImage
              position="left"
              src={logo ?? "/favicon.png"}
              style={{ height: "50px" }}
              aspectRatio={1.5}
            />
            <View style={{ display: "flex", gap: "2px" }}>
              <Text
                variant="lg"
                weight="semibold"
                color="#0f172a"
                style={{ margin: 0 }}
              >
                INVOICE
              </Text>
            </View>
          </View>
          {/* <Divider></Divider> */}
          <View
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <View style={{ maxWidth: guarantor ? "30%" : "50%" }}>
              <Text weight="bold" style={{ margin: 0 }}>
                Customer Details
              </Text>
              <Text weight="bold" style={{ margin: 0 }}>
                {customer.name}
              </Text>
              <Text weight="bold" style={{ margin: 0 }}>
                {customer.phone}
              </Text>
              <Text weight="bold" style={{ margin: 0 }}>
                {customer.cnic}
              </Text>
              <Text weight="bold" style={{ margin: 0 }}>
                {customer.address}
              </Text>
            </View>
            {guarantor && (
              <View style={{ maxWidth: "30%" }}>
                <Text weight="bold" style={{ margin: 0 }}>
                  Guarantor Details
                </Text>
                <Text weight="bold" style={{ margin: 0 }}>
                  {guarantor.name}
                </Text>
                <Text weight="bold" style={{ margin: 0 }}>
                  {guarantor.relation}
                </Text>
                <Text weight="bold" style={{ margin: 0 }}>
                  {guarantor.phone}
                </Text>
                <Text weight="bold" style={{ margin: 0 }}>
                  {guarantor.cnic}
                </Text>
                <Text weight="bold" style={{ margin: 0 }}>
                  {guarantor.address}
                </Text>
              </View>
            )}
            <View style={{ display: "flex", gap: 0, alignItems: "flex-end" }}>
              <Text style={{ margin: 0 }}>
                <Text weight="bold">Invoice number: </Text>
                {invoiceNumber}
              </Text>
              <Text style={{ margin: 0 }}>
                <Text weight="bold">Invoice date: </Text>
                {`${format(invDate, "dd/MM/yyyy")}`}
              </Text>
              <Text style={{ margin: 0 }}>
                <Text weight="bold">Created by: </Text>
                {createdBy}
              </Text>
            </View>
          </View>

          <Divider />
          <Table variant="striped">
            <TableHeader>
              <TableRow header>
                <TableCell>Item</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Cost</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item: any, index: number) => (
                <TableRow key={index}>
                  <TableCell>
                    <Text weight="bold" noMargin>
                      {item.productName}
                    </Text>
                  </TableCell>
                  <TableCell>
                    {item.attributes?.length > 0 && (
                      <View
                        style={{
                          display: "flex",
                          gap: "4px",
                          justifyContent: "center",
                        }}
                      >
                        {item.attributes.map((attr: any, index: number) => (
                          <Text key={index} noMargin variant="xs">
                            <Text weight="bold">{attr.key}</Text>: {attr.value}
                          </Text>
                        ))}
                      </View>
                    )}
                  </TableCell>
                  <TableCell>
                    <Text>Rs {item.sellingPrice.toString()}</Text>
                  </TableCell>
                  <TableCell align="right">
                    <Text>Rs {item.sellingPrice.toString()}</Text>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            {/* <TableFooter>
              <TableRow footer>
                <TableCell>{""}</TableCell>
                <TableCell style={{ borderLeftWidth: 0 }}>{""}</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="right">
                  
                </TableCell>
              </TableRow>
            </TableFooter> */}
          </Table>
          <View
            style={{
              display: "flex",
              flexDirection: "column",
              border: "1px solid grey",
              width: "40%",
              alignSelf: "flex-end",
            }}
          >
            {/* ROW: TOTAL */}
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                borderBottom: "1px solid grey",
              }}
            >
              {/* COLUMN: LABEL */}
              <View
                style={{
                  width: "50%",
                  padding: "0px 8px",

                  borderRight: "1px solid grey",
                  justifyContent: "center",
                }}
              >
                <Text weight="bold">Total</Text>
              </View>

              {/* COLUMN: VALUE */}
              <View
                style={{
                  width: "50%",
                  padding: 8,
                  alignItems: "flex-end",
                  justifyContent: "center",
                }}
              >
                <Text weight="bold">Rs {totalAmount.toString()}</Text>
              </View>
            </View>

            {/* ROW: ADVANCE */}
            {installment && (
              <>
                <View
                  style={{
                    flexDirection: "row",
                    borderBottom: "1px solid grey",
                  }}
                >
                  {/* COLUMN: LABEL */}
                  <View
                    style={{
                      width: "50%",
                      padding: 8,
                      borderRight: "1px solid grey",
                      justifyContent: "center",
                    }}
                  >
                    <Text weight="bold">Advance</Text>
                  </View>

                  {/* COLUMN: VALUE */}
                  <View
                    style={{
                      width: "50%",
                      padding: 8,
                      alignItems: "flex-end",
                      justifyContent: "center",
                    }}
                  >
                    <Text weight="bold">
                      - Rs {installment?.advancePaid.toString()}
                    </Text>
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                  }}
                >
                  {/* COLUMN: LABEL */}
                  <View
                    style={{
                      width: "50%",
                      padding: 8,
                      borderRight: "1px solid grey",
                      justifyContent: "center",
                    }}
                  >
                    <Text weight="bold">Remaining</Text>
                  </View>

                  {/* COLUMN: VALUE */}
                  <View
                    style={{
                      width: "50%",
                      padding: 8,
                      alignItems: "flex-end",
                      justifyContent: "center",
                    }}
                  >
                    <Text weight="bold">Rs {remaining.toString()}</Text>
                  </View>
                </View>
              </>
            )}
          </View>
          {schedule.length > 0 && (
            <>
              <Divider />

              <Text
                weight="bold"
                variant="lg"
                style={{ marginTop: 20, marginBottom: 10 }}
              >
                Installment Schedule
              </Text>

              <Table variant="striped">
                <TableHeader>
                  <TableRow header>
                    <TableCell>#</TableCell>
                    <TableCell>Due Date</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {schedule.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.InstallmentNumber.toString()}</TableCell>

                      <TableCell>
                        {format(new Date(item.DueDate), "dd/MM/yyyy")}
                      </TableCell>

                      <TableCell>
                        <Text
                          style={{
                            paddingTop: 10,
                          }}
                        >
                          Rs {item.Amount ? item.Amount.toString() : 0}
                        </Text>
                      </TableCell>

                      <TableCell>{item.Status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
          <PageFooter
            centerText="Created By @Aureh"
            sticky={true}
            style={{ marginBottom: "10px" }}
          />
        </Page>
      </Document>
    </PdfxThemeProvider>
  );
};

export default Invoice;

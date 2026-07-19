import React, { useState } from "react";
import { useSupplierDetailsQuery } from "../service";
import { useNavigate, useParams } from "react-router-dom";
import { Loader } from "@/components/svg";
import { Badge, ListingHeader, ListingTable } from "@/components";
import { format } from "date-fns";
import { ArrowLeft, BanknoteArrowUp } from "lucide-react";
import TransferToSupplier from "../Components/TransferToSupplier";
import ExportPlainTable from "@/features/Customers/Components/ExportPlainTable";
import ExportableSection from "@/components/ui/exportablePDF";

const SupplierDetails: React.FC = () => {
  const { SupplierID } = useParams();
  const navigate = useNavigate();
  const [collectDrawer, setCollectDrawer] = useState<boolean>(false);

  const { data, isLoading, isFetching } = useSupplierDetailsQuery(SupplierID, {
    skip: !SupplierID,
    refetchOnMountOrArgChange: true,
  });

  const handleHeaderActionButtonClick = (e: string) => {
    if (e.toLowerCase() === "back") {
      navigate(-1);
    } else if (e.toLowerCase() === "pay-supplier") {
      setCollectDrawer(true);
    }
  };

  const transactionTypeBadge = (type: string) => (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: "9999px",
        color: "#ffffff",
        fontSize: "10px",
        fontWeight: 600,
        background: type?.toLowerCase() === "purchase" ? "#ef4444" : "#6b7280",
      }}
    >
      {type}
    </span>
  );

  return (
    <div className="">
      {isLoading || isFetching ? (
        <div className="flex w-full h-[85vh] items-center justify-center">
          <Loader />
        </div>
      ) : (
        /*main div*/
        <div className="flex flex-col space-y-5">
          <ListingHeader
            heading={data?.Supplier?.SupplierName}
            subTitle={
              data?.Supplier?.ContactName +
              " | Contact: " +
              data?.Supplier?.Phone
            }
            handleHeaderActionButtonClick={handleHeaderActionButtonClick}
            headerActionButtons={[
              {
                action: "pay-supplier",
                buttonText: "Pay Supplier",
                preIcon: <BanknoteArrowUp />,
                type: "button",
                className: "px-3 py-2 bg-textBlack",
                disabled: data?.Totals?.Balance === 0,
              },
              {
                action: "back",
                buttonText: "Back",
                preIcon: <ArrowLeft />,
                type: "button",
                className: "px-3 py-2",
              },
            ]}
          />
          <ExportableSection
            filename={`ledger-${data?.Supplier?.SupplierName ?? SupplierID}`}
            className="bg-white rounded-lg shadow-sm p-4"
          >
            {/* <h1 className="text-xl font-bold text-textBlack">Ledger</h1> */}
            <div className="grid grid-cols-2 gap-4  md:grid-cols-3">
              {/* Total Debit */}
              <div className="bg-red-600 rounded-lg p-5 font-bold text-white">
                <h1>Total Debit</h1>
                <p>Rs {data?.Totals?.TotalDebit}</p>
              </div>

              {/* Total Credit */}
              <div className="bg-green-600 rounded-lg p-5 font-bold text-white">
                <h1>Total Credit</h1>
                <p>Rs {data?.Totals?.TotalCredit}</p>
              </div>

              {/* Balance */}
              <div className="col-span-2 md:col-span-1 bg-menuColor/80 rounded-lg p-5 font-bold text-white">
                <h1>Total Balance</h1>
                <p>Rs {data?.Totals?.Balance}</p>
              </div>
            </div>
          </ExportableSection>

          <ExportableSection
            filename={`ledger-transactions-${data?.Supplier?.SupplierName ?? SupplierID}`}
            className="bg-white rounded-lg shadow-sm p-4"
            exportContent={
              <div style={{ fontFamily: "inherit", color: "#111827" }}>
                <h1
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    marginBottom: "10px",
                  }}
                >
                  Ledger — {data?.Supplier?.SupplierName}
                </h1>
                <ExportPlainTable
                  data={data?.Ledger ?? []}
                  columns={[
                    {
                      key: "TransactionDate",
                      label: "Transaction Date",
                      render: (e) => format(e?.TransactionDate, "dd/MM/yyyy"),
                    },
                    {
                      key: "TransactionType",
                      label: "Transaction Type",
                      render: (e) => transactionTypeBadge(e?.TransactionType),
                    },
                    {
                      key: "DebitAmount",
                      label: "Debit",
                      align: "right",
                      render: (e) =>
                        e?.DebitAmount === 0 ? "--" : `${e?.DebitAmount} PKR`,
                    },
                    {
                      key: "CreditAmount",
                      label: "Credit",
                      align: "right",
                      render: (e) =>
                        e?.CreditAmount === 0 ? "--" : `${e?.CreditAmount} PKR`,
                    },
                    {
                      key: "RunningBalance",
                      label: "Balance",
                      align: "right",
                      render: (e) =>
                        e?.RunningBalance === 0
                          ? "--"
                          : `${e?.RunningBalance} PKR`,
                    },
                    {
                      key: "Remarks",
                      label: "Remarks",
                      align: "left",
                    },
                  ]}
                />
              </div>
            }
          >
            <ListingTable
              data={data?.Ledger}
              defaultSort={{ direction: "ASC", key: "TransactionDate" }}
              headers={[
                {
                  key: "TransactionDate",
                  label: "Transaction Date",
                  columnAlignClassName: "py-2",
                  render: (e) => (
                    <h1>{format(e?.TransactionDate, "dd/MM/yyy")}</h1>
                  ),
                },
                {
                  key: "TransactionType",
                  label: "Transaction Type",
                  render: (e) => (
                    <Badge
                      variant="active"
                      value={e?.TransactionType}
                      className={
                        e?.TransactionType.toLowerCase() === "purchase"
                          ? "bg-red-500"
                          : ""
                      }
                    />
                  ),
                },
                {
                  key: "DebitAmount",
                  label: "Debit",
                  columnAlignClassName: "text-start font-semibold ",
                  render: (e) =>
                    e?.DebitAmount === 0 ? (
                      <span>--</span>
                    ) : (
                      <span className="text-red-500">{e?.DebitAmount} PKR</span>
                    ),
                },
                {
                  key: "CreditAmount",
                  label: "Credit",
                  columnAlignClassName: "text-start font-semibold ",
                  render: (e) =>
                    e?.CreditAmount === 0 ? (
                      <span>--</span>
                    ) : (
                      <span className="text-green-500">
                        {e?.CreditAmount} PKR
                      </span>
                    ),
                },
                {
                  key: "RunningBalance",
                  label: "Balance",
                  columnAlignClassName:
                    "text-start font-semibold text-textBlack/70",
                  render: (e) =>
                    e?.RunningBalance === 0 ? (
                      <span>--</span>
                    ) : (
                      <span>{e?.RunningBalance} PKR</span>
                    ),
                },
                {
                  key: "Remarks",
                  label: "Remarks",
                  tooltip: true,
                  dataClassName: "w-50 truncate",
                },
              ]}
            />
          </ExportableSection>
        </div>
      )}
      {collectDrawer && (
        <TransferToSupplier open={collectDrawer} setOpen={setCollectDrawer} />
      )}
    </div>
  );
};

export default SupplierDetails;

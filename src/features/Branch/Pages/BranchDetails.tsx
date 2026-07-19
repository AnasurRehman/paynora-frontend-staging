import React, { useState } from "react";
import { useBranchDetailsQuery } from "../service";
import { useNavigate, useParams } from "react-router-dom";
import { Loader } from "@/components/svg";
import { Badge, ListingHeader, ListingTable } from "@/components";
import { format } from "date-fns";
import { ArrowLeft, BanknoteArrowUp } from "lucide-react";
import TransferToClient from "../Components/TransferToClient";
import ExportPlainTable from "@/features/Customers/Components/ExportPlainTable";
import ExportableSection from "@/components/ui/exportablePDF";

const BranchDetails: React.FC = () => {
  const navigate = useNavigate();
  const { BranchID } = useParams();
  const { data, isLoading, isFetching } = useBranchDetailsQuery(BranchID, {
    skip: !BranchID,
    refetchOnMountOrArgChange: true,
  });

  const [collectDrawer, setCollectDrawer] = useState<boolean>(false);

  const handleHeaderActionButtonClick = (e: string) => {
    if (e.toLowerCase() === "back") {
      navigate(-1);
    } else if (e.toLowerCase() === "collect-payment") {
      setCollectDrawer(true);
    }
  };

  const directionBadge = (direction: string) => (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: "9999px",
        color: "#ffffff",
        fontSize: "10px",
        fontWeight: 600,
        background: direction?.toLowerCase() !== "in" ? "#ef4444" : "#6b7280",
      }}
    >
      {direction}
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
            handleHeaderActionButtonClick={handleHeaderActionButtonClick}
            heading={data?.Details?.BranchName}
            subTitle={
              (data?.Details?.City ?? "") +
              " | " +
              (data?.Details?.State ?? "") +
              " | " +
              (data?.Details?.ZipCode ?? "")
            }
            headerActionButtons={[
              {
                action: "collect-payment",
                buttonText: "Collect",
                preIcon: <BanknoteArrowUp />,
                type: "button",
                disabled: data?.Amount === 0,
                className: "px-3 py-2 bg-textBlack",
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
            filename={`balance-${data?.Details?.BranchName ?? BranchID}`}
            className="bg-white rounded-lg shadow-sm p-4"
          >
            {/* <h1 className="text-xl font-bold text-textBlack">Total Amount</h1> */}
            <div className="grid grid-cols-2 gap-4  md:grid-cols-3">
              {/* Balance */}
              <div className="col-span-2 md:col-span-1 bg-menuColor/80 rounded-lg p-5 font-bold text-white">
                <h1>Total Balance</h1>
                <p>Rs {data?.Amount}</p>
              </div>
            </div>
          </ExportableSection>

          <ExportableSection
            filename={`ledger-transactions-${data?.Details?.BranchName ?? BranchID}`}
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
                  Ledger — {data?.Details?.BranchName}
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
                      key: "Direction",
                      label: "Transaction Type",
                      render: (e) => directionBadge(e?.Direction),
                    },
                    {
                      key: "Amount",
                      label: "Amount",
                      align: "right",
                    },
                    {
                      key: "ReferenceType",
                      label: "Reference Type",
                      align: "left",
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
                  key: "Direction",
                  label: "Transaction Type",
                  render: (e) => (
                    <Badge
                      variant="active"
                      value={e?.Direction}
                      className={
                        e?.Direction.toLowerCase() !== "in"
                          ? "bg-red-500 w-1/2 flex items-center justify-center"
                          : "w-1/2 flex items-center justify-center"
                      }
                    />
                  ),
                },
                {
                  key: "Amount",
                  label: "Amount",
                  columnAlignClassName: "text-start font-semibold ",
                  // render: (e) =>
                  //   e?.DebitAmount === 0 ? (
                  //     <span>--</span>
                  //   ) : (
                  //     <span className="text-red-500">{e?.DebitAmount} PKR</span>
                  //   ),
                },
                {
                  key: "ReferenceType",
                  label: "Reference Type",
                  columnAlignClassName: "text-start font-semibold ",
                  // render: (e) =>
                  //   e?.CreditAmount === 0 ? (
                  //     <span>--</span>
                  //   ) : (
                  //     <span className="text-green-500">
                  //       {e?.CreditAmount} PKR
                  //     </span>
                  //   ),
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
        <TransferToClient open={collectDrawer} setOpen={setCollectDrawer} />
      )}
    </div>
  );
};

export default BranchDetails;

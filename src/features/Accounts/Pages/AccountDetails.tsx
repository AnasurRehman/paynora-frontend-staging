import React, { useState } from "react";
import { useAccountDetailsQuery } from "../service";
import { useNavigate, useParams } from "react-router-dom";
import { Loader } from "@/components/svg";
import { Badge, ListingHeader, ListingTable } from "@/components";
import { format } from "date-fns";
import { ArrowLeft, BanknoteArrowUp } from "lucide-react";
import DepositAccount from "../Components/DepositAmount";

const AccountDetail: React.FC = () => {
  const navigate = useNavigate();
  const { AccountID } = useParams();
  const { data, isLoading, isFetching } = useAccountDetailsQuery(AccountID, {
    skip: !AccountID,
    refetchOnMountOrArgChange: true,
  });

  const [collectDrawer, setCollectDrawer] = useState<boolean>(false);

  const handleHeaderActionButtonClick = (e: string) => {
    if (e.toLowerCase() === "back") {
      navigate(-1);
    } else if (e.toLowerCase() === "deposit-payment") {
      setCollectDrawer(true);
    }
  };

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
            heading={data?.Detail?.AccountName}
            subTitle={data?.Detail?.AccountType ?? ""}
            headerActionButtons={[
              {
                action: "deposit-payment",
                buttonText: "Deposit",
                preIcon: <BanknoteArrowUp />,
                type: "button",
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
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h1 className="text-xl font-bold text-textBlack">Account Ledger</h1>
            <div className="grid grid-cols-2 gap-4 mt-4 md:grid-cols-3">
              {/* Total Debit */}
              <div className="bg-red-600 rounded-lg p-5 font-bold text-white">
                <h1>Total Debit</h1>
                <p>Rs {data?.Summary?.TotalOut}</p>
              </div>

              {/* Total Credit */}
              <div className="bg-green-600 rounded-lg p-5 font-bold text-white">
                <h1>Total Credit</h1>
                <p>Rs {data?.Summary?.TotalIn}</p>
              </div>

              {/* Balance */}
              <div className="col-span-2 md:col-span-1 bg-menuColor/80 rounded-lg p-5 font-bold text-white">
                <h1>Total Balance</h1>
                <p>Rs {data?.Summary?.Balance}</p>
              </div>
            </div>
          </div>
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
        </div>
      )}
      {collectDrawer && (
        <DepositAccount open={collectDrawer} setOpen={setCollectDrawer} />
      )}
    </div>
  );
};

export default AccountDetail;

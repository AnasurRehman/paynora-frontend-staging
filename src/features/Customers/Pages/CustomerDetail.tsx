import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useGetCustomersByIdQuery,
  usePayInstallmentMutation,
} from "../service";
import {
  Badge,
  FormModal,
  ListingHeader,
  NotificationModal,
} from "@/components";
import {
  ArrowLeft,
  BanknoteArrowUp,
  LaptopMinimalCheck,
  Loader,
  TriangleAlert,
} from "lucide-react";
import { format } from "date-fns";
import { SimpleTable } from "@/components/ui/table";
import * as Yup from "yup";

const CustomerDetail: React.FC = () => {
  const { CustomerID } = useParams();
  const navigate = useNavigate();
  const [installmentPlanId, setInstallmentPlanId] = useState<number | null>(
    null,
  );
  const [apiResponse, setApiResponse] = useState<{
    type: "SUCCESS" | "ERROR" | null;
    message: string;
    open: boolean;
  }>({ type: null, message: "", open: false });

  const {
    data: getCustomer,
    isLoading,
    isFetching,
  } = useGetCustomersByIdQuery(CustomerID);
  const [payInstallment, { isLoading: isInstallmentSubmitting }] =
    usePayInstallmentMutation();

  const Details = getCustomer?.Data?.Customer;
  const Ledger = getCustomer?.Data?.LedgerSummary;
  const InstallmentSales = getCustomer?.Data?.InstallmentSales;
  const FullSales = getCustomer?.Data?.FullSales;
  const handleHeaderActionButtonClick = (e: string, v?: any) => {
    if (e.toLowerCase() === "back") {
      navigate(-1);
    } else if (e.toLowerCase() === "installment") {
      setInstallmentPlanId(v?.InstallmentPlanID);
    }
  };

  const handleInstallmentPayment = async (values: any) => {
    await payInstallment({
      CustomerID,
      installmentPlanId,
      amountPaid: +values.amountPaid,
      PaidOn: values.PaidOn,
    }).then((res: any) => {
      setInstallmentPlanId(null);
      if (res?.data) {
        setApiResponse({
          type: "SUCCESS",
          message: res?.data?.Message,
          open: true,
        });
      } else
        setApiResponse({
          type: "ERROR",
          message: res?.error?.data?.message,
          open: true,
        });
    });
  };
  return (
    <div>
      {isLoading || isFetching ? (
        <div>
          <Loader />
        </div>
      ) : (
        <div className="space-y-4">
          <ListingHeader
            heading={Details.Name}
            handleHeaderActionButtonClick={handleHeaderActionButtonClick}
            headerActionButtons={[
              {
                action: "back",
                buttonText: "Back",
                preIcon: <ArrowLeft />,
                type: "button",
                className: "px-3 py-1",
              },
            ]}
          />
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h1 className="text-xl font-bold text-textBlack">
              Customer Details
            </h1>
            <h1 className="font-semibold text-textBlack mt-2">
              Customer Phone:{" "}
              <span className="font-normal text-gray-800">
                {Details?.Phone}
              </span>
            </h1>
            <h1 className="font-semibold text-textBlack">
              Customer CNIC:{" "}
              <span className="font-normal text-gray-800">{Details?.CNIC}</span>
            </h1>
            <h1 className="font-semibold text-textBlack">Customer Address:</h1>
            <p className="font-normal text-gray-800">{Details?.Address}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h1 className="text-xl font-bold text-textBlack">
              Customer Ledger
            </h1>
            <div className="grid grid-cols-2 gap-4 mt-4 md:grid-cols-3">
              {/* Total Debit */}
              <div className="bg-red-600 rounded-lg p-5 font-bold text-white">
                <h1>Total Debit</h1>
                <p>Rs {Ledger?.TotalDebit}</p>
              </div>

              {/* Total Credit */}
              <div className="bg-green-600 rounded-lg p-5 font-bold text-white">
                <h1>Total Credit</h1>
                <p>Rs {Ledger?.TotalCredit}</p>
              </div>

              {/* Balance */}
              <div className="col-span-2 md:col-span-1 bg-menuColor/80 rounded-lg p-5 font-bold text-white">
                <h1>Total Balance</h1>
                <p>Rs {Ledger?.Balance}</p>
              </div>
            </div>
          </div>
          {InstallmentSales?.length > 0 &&
            InstallmentSales?.map((installment: any, index: number) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-sm p-4 space-y-3"
              >
                <h1 className="text-xl font-bold text-textBlack">
                  Installment Details for{" "}
                  {installment?.Products[0]?.ProductName}
                </h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2">
                  <div className="space-y-2">
                    <h1 className="font-semibold text-textBlack">
                      Start Date:{" "}
                      <span className="font-normal text-gray-800">
                        {format(installment?.CreatedOn, "dd/MM/yyyy")}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Selling Price:{" "}
                      <span className="font-normal text-gray-800">
                        Rs {installment?.Products[0]?.SellingPrice}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Advance Paid:{" "}
                      <span className="font-normal text-gray-800">
                        Rs {installment?.InstallmentPlan?.AdvancePaid}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Monthly Installment:{" "}
                      <span className="font-normal text-gray-800">
                        Rs {installment?.InstallmentPlan?.InstallmentAmount}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Total Installments:{" "}
                      <span className="font-normal text-gray-800">
                        Rs {installment?.InstallmentPlan?.InstallmentCount}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Remaining Amount:{" "}
                      <span className="font-normal text-gray-800">
                        Rs {installment?.InstallmentPlan?.RemainingAmount}
                      </span>
                    </h1>
                  </div>
                  <div className="space-y-2">
                    <h1 className="font-semibold text-textBlack">
                      Guarantor Name:{" "}
                      <span className="font-normal text-gray-800">
                        {installment?.Guarantor?.Name}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Guarantor Phone:{" "}
                      <span className="font-normal text-gray-800">
                        {installment?.Guarantor?.Phone}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Guarantor CNIC:{" "}
                      <span className="font-normal text-gray-800">
                        {installment?.Guarantor?.CNIC}
                      </span>
                    </h1>
                    <h1 className="font-semibold text-textBlack">
                      Guarantor Address:{" "}
                      <span className="font-normal text-gray-800">
                        {installment?.Guarantor?.Address}
                      </span>
                    </h1>
                  </div>
                </div>
                <SimpleTable
                  data={installment?.InstallmentPlan?.Schedule}
                  headers={[
                    {
                      key: "InstallmentNumber",
                      label: "Installment No.",
                      dataClassName: "text-center",
                      tableHeaderClassName: "justify-center",
                      columnAlignClassName: "py-2",
                    },
                    {
                      key: "DueDate",
                      label: "Due Date",
                      render: (e) => <h1>{format(e?.DueDate, "dd/MM/yyy")}</h1>,
                      dataClassName: "text-center",
                      tableHeaderClassName: "justify-center",
                      columnAlignClassName: "py-2",
                    },
                    {
                      key: "PaidOn",
                      label: "Paid On",
                      render: (e) => (
                        <h1>
                          {e?.PaidOn ? format(e?.PaidOn, "dd/MM/yyy") : "--"}
                        </h1>
                      ),
                      dataClassName: "text-center",
                      tableHeaderClassName: "justify-center",
                      columnAlignClassName: "py-2",
                    },
                    {
                      key: "ExpectedAmount",
                      label: "Expected Amount",
                      dataClassName: "text-center",
                      tableHeaderClassName: "justify-center",
                      columnAlignClassName: "py-2",
                      render: (e) => <h1>Rs {e?.ExpectedAmount}</h1>,
                    },
                    {
                      key: "PaidAmount",
                      label: "Paid Amount",
                      dataClassName: "text-center",
                      tableHeaderClassName: "justify-center",
                      columnAlignClassName: "py-2",
                      render: (e) =>
                        e?.PaidAmount ? (
                          <h1>Rs {e?.PaidAmount}</h1>
                        ) : (
                          <h1>--</h1>
                        ),
                    },
                    {
                      key: "Status",
                      label: "Status",
                      dataClassName: "text-center",
                      tableHeaderClassName: "justify-center",
                      columnAlignClassName: "py-2",
                      render: (e) => (
                        <Badge
                          variant="active"
                          value={e?.Status}
                          className={
                            e?.Status.toLowerCase() === "paid"
                              ? "bg-green-500 px-2"
                              : "bg-orange-400 px-2"
                          }
                        />
                      ),
                    },
                  ]}
                  actions={[
                    {
                      action: "installment",
                      isDisabled: (e) => e?.Status.toLowerCase() === "paid",
                      label: "Pay Installment",
                      icon: <BanknoteArrowUp />,
                      onClick: (e) =>
                        handleHeaderActionButtonClick("installment", e),
                    },
                  ]}
                />
              </div>
            ))}
          {FullSales?.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-4 space-y-2">
              <h1 className="text-xl font-bold text-textBlack">
                Cash Sale Details
              </h1>
              <SimpleTable
                data={FullSales}
                headers={[
                  {
                    key: "CreatedOn",
                    label: "Created On",
                    dataClassName: "text-center",
                    tableHeaderClassName: "justify-center",
                    columnAlignClassName: "py-2",
                    render: (e) => (
                      <h1>{format(e?.CreatedOn, "dd/MM/yyyy")}</h1>
                    ),
                  },
                  {
                    key: "ProductName",
                    label: "Product Name",
                    dataClassName: "text-center",
                    tableHeaderClassName: "justify-center",
                    columnAlignClassName: "py-2",
                  },
                  {
                    key: "SellingPrice",
                    label: "Selling Price",
                    dataClassName: "text-center",
                    tableHeaderClassName: "justify-center",
                    columnAlignClassName: "py-2",
                  },
                ]}
              />
            </div>
          )}
        </div>
      )}
      {installmentPlanId && (
        <FormModal
          header="Add Installment"
          open={Boolean(installmentPlanId)}
          setOpen={() => setInstallmentPlanId(null)}
          formId="installment"
          fields={[
            {
              name: "PaidOn",
              label: "Payment Date",
              entity: "date",
              value: new Date(),
              className: "z-[99] bg-red-400",
            },
            {
              name: "amountPaid",
              label: "Installment Amount",
              required: true,
              customValidation: Yup.number()
                .positive("Installment must be greater than 0")
                .typeError("Installment amount must be a number")
                .required("Installment amount is required"),
            },
          ]}
          isLoading={isInstallmentSubmitting}
          submitButtonText="Submit"
          handleSubmitData={handleInstallmentPayment}
        />
      )}
      <NotificationModal
        open={apiResponse.open}
        setOpen={() => setApiResponse({ message: "", open: false, type: null })}
        title={apiResponse.type ?? ""}
        subtitle={apiResponse.message}
        dialogClassName={
          apiResponse.type === "ERROR" ? "border-red-500" : "border-green-500"
        }
        icon={
          apiResponse.type === "ERROR" ? (
            <TriangleAlert className="text-red-500" />
          ) : (
            <LaptopMinimalCheck className="text-green-500" />
          )
        }
      />
    </div>
  );
};

export default CustomerDetail;

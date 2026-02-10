import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreateAccountsMutation,
  useGetAccountsByIdQuery,
  useUpdateAccountsMutation,
} from "../service";
import { EntityDrawer, NotificationModal } from "@/components";
import { Check, TriangleAlert } from "lucide-react";
import * as Yup from "yup";

const AddAccount: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const AccountID = location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  const {
    data: GetAccountData,
    isLoading,
    isFetching,
  } = useGetAccountsByIdQuery(AccountID, {
    skip: !AccountID,
    refetchOnMountOrArgChange: true,
  });

  const [createAccount, { isLoading: isCreating }] =
    useCreateAccountsMutation();

  const [updateAccount, { isLoading: isUpdating }] =
    useUpdateAccountsMutation();

  const handleSubmit = async (data: any) => {
    let result: any;
    if (AccountID) {
      result = await updateAccount({ AccountID, ...data });
    } else {
      result = await createAccount(data);
    }

    if (result?.data) {
      setApiResult({
        Status: result?.data?.Status,
        Message: result?.data?.Message,
      });
    } else
      setApiResult({
        Status: false,
        Message: result?.error?.data?.message || "An error occurred",
      });
  };

  const handleExit = () => {
    setApiResult({ Status: null, Message: "" });
    navigate(-1);
  };

  const fields = [
    {
      name: "AccountName",
      label: "Bank Name",
      value: GetAccountData?.Data?.AccountName,
      required: true,
      customValidation: Yup.string().required("Account Name is required"),
    },
    {
      name: "AccountType",
      label: "Account Type",
      entity: "select",
      items: [
        { label: "Bank", value: 1 },
        { label: "Cash", value: 2 },
        { label: "Wallet", value: 3 },
      ],
      value: GetAccountData?.Data?.AccountType,
      required: true,
      customValidation: Yup.string().required("Account Type is required"),
    },
    {
      name: "Balance",
      label: "Account Balance",
      value: GetAccountData?.Data?.Balance,
      required: true,
      isDisabled: Boolean(AccountID),
      subTitle:
        !Boolean(AccountID) && "The balance is set and cannot be adjusted. ",
    },
  ];
  return (
    <>
      <EntityDrawer
        open={true}
        setOpen={() => navigate(-1)}
        fields={fields}
        handleSubmit={handleSubmit}
        isEditMode={!!AccountID}
        title={AccountID ? "Edit Account" : "Add Account"}
        entityName="Account"
        loading={isLoading || isFetching}
        buttonLoading={isCreating || isUpdating}
      />
      <NotificationModal
        open={apiResult.Status === true}
        icon={<Check />}
        setOpen={handleExit}
        title="Success"
        subtitle={apiResult.Message}
        dialogClassName="border-green-500 text-green-500"
        subTitleClassName="font-normal"
        titleClassName="text-textBlack"
      />
      <NotificationModal
        open={apiResult.Status === false}
        icon={<TriangleAlert />}
        setOpen={() => setApiResult({ Status: null, Message: "" })}
        title="Error"
        closeButton=""
        subtitle={apiResult.Message}
        titleClassName="text-textBlack"
        subTitleClassName="font-normal"
        dialogClassName="border-red-500 text-red-500"
      />
    </>
  );
};

export default AddAccount;

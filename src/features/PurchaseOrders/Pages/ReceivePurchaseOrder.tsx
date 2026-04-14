import { useGetAllProductsQuery } from "@/features/Product/service";
import { useGetAllSuppliersQuery } from "@/features/Supplier/service";
import { Form, FormikProvider, useFormik } from "formik";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useGetPurchaseOrdersByIdQuery,
  useReceivePurchaseOrdersStatusMutation,
} from "../service";
import {
  Button,
  CustomSelect,
  DrawerFooter,
  DrawerHeader,
  FormInput,
  NotificationModal,
  ResponsiveDrawer,
} from "@/components";
import { Check, PanelLeftClose, TriangleAlert } from "lucide-react";
import * as Yup from "yup";
import { getArrayFieldError } from "@/helper";

const MarginType = [
  { label: "Fixed", value: 1 },
  { label: "Percent", value: 0 },
];

const ReceivePurchaseOrder: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const PurchaseOrderID =
    location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  let totalAmount: number;

  const {
    data: GetSuppliers,
    isLoading: isSupplierLoading,
    isFetching: isSupplierFetching,
  } = useGetAllSuppliersQuery({
    filters: {
      Active: true,
    },
  });

  const {
    data: GetProducts,
    isLoading: isProductLoading,
    isFetching: isProductFetching,
  } = useGetAllProductsQuery(null);

  const {
    data: GetPurchaseOrderData,
    isLoading: isOrderLoading,
    isFetching: isOrderFetching,
  } = useGetPurchaseOrdersByIdQuery(PurchaseOrderID, {
    skip: !PurchaseOrderID,
  });

  const [receivePurchaseOrder, { isLoading: isReceiveLoading }] =
    useReceivePurchaseOrdersStatusMutation();

  const handleExit = () => {
    setApiResult({ Status: null, Message: "" });
    navigate("/portal/purchase-orders");
  };

  const initialValues = {
    SupplierID: GetPurchaseOrderData?.Data?.SupplierID,
    ExpectedDate: GetPurchaseOrderData?.Data?.ExpectedDate,
    TotalAmount: null,
    OrderDetails: GetPurchaseOrderData?.Data?.OrderDetails.map((item: any) => {
      return {
        ...item,
        MarginType: null,
        MarginValue: null,
        QuantityReceived: item.QuantityOrdered,
      };
    }) ?? [
      {
        ProductID: "",
        QuantityOrdered: null,
        UnitCost: null,
        MarginType: null,
        MarginValue: null,
      },
    ],
  };

  const PurchaseOrderReceiveSchema = Yup.object({
    SupplierID: Yup.number().required("Supplier is required"),

    ExpectedDate: Yup.date().required("Expected date is required"),

    TotalAmount: Yup.number().nullable(),

    OrderDetails: Yup.array()
      .of(
        Yup.object({
          QuantityReceived: Yup.number()
            .required("Received quantity is required")
            .min(0, "Received quantity cannot be negative")
            .test(
              "qty-received-check",
              "Received quantity cannot exceed ordered quantity",
              function (value) {
                return value <= this.parent.QuantityOrdered;
              },
            ),

          UnitCost: Yup.number()
            .required("Unit cost is required")
            .moreThan(0, "Unit cost must be greater than 0"),

          MarginType: Yup.string().required("Margin type is required"),

          MarginValue: Yup.number()
            .required("Margin value is required")
            .moreThan(0, "Margin must be greater than 0")
            .when("MarginType", {
              is: "PERCENT",
              then: (schema) =>
                schema.max(100, "Margin percent cannot exceed 100"),
            }),
        }),
      )
      .min(1, "At least one product is required"),
  });

  const handleSubmit = async (data: any) => {
    let result: any;
    result = await receivePurchaseOrder({ PurchaseOrderID, body: data });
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

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    onSubmit: handleSubmit,
    validationSchema: PurchaseOrderReceiveSchema,
  });
  totalAmount = formik.values.OrderDetails.reduce(
    (sum: number, item: any) =>
      sum + (Number(item.QuantityOrdered) || 0) * (Number(item.UnitCost) || 0),
    0,
  );

  return (
    <>
      <ResponsiveDrawer
        open={true}
        setOpen={() => navigate(-1)}
        loading={
          isSupplierLoading ||
          isSupplierFetching ||
          isProductLoading ||
          isProductFetching ||
          isOrderLoading ||
          isOrderFetching ||
          isReceiveLoading
        }
        drawerContentClassName="data-[vaul-drawer-direction=right]:sm:max-w-1/3"
        header={
          <DrawerHeader className="flex flex-row w-full items-center ">
            <h1 className="text-xl font-semibold">Receieve Purchase Order</h1>
            <Button
              className="bg-primary text-white ml-auto p-1.5"
              onClick={() => navigate(-1)}
            >
              <PanelLeftClose />
            </Button>
          </DrawerHeader>
        }
        children={
          <FormikProvider value={formik}>
            <Form id="purchaseOrder" className="px-4 space-y-4">
              <div className="flex space-x-2">
                <h1 className="font-semibold text-textBlack">Date:</h1>
                <span className="text-textBlack">
                  {GetPurchaseOrderData?.Data?.OrderDate}
                </span>
              </div>
              {/* <div className="flex space-x-2">
                <h1 className="font-semibold text-textBlack">Expected Date:</h1>
                <span className="text-textBlack">
                  {formik.values.ExpectedDate ?? "--"}
                </span>
              </div> */}
              <div className="flex space-x-2">
                <h1 className="font-semibold text-textBlack">Supplier Name:</h1>
                <span className="text-textBlack break-all">
                  {
                    GetSuppliers?.Data?.find(
                      (item: any) =>
                        item.SupplierID === formik.values.SupplierID,
                    )?.SupplierName
                  }
                </span>
              </div>

              <div className="space-y-4 ">
                <div className="flex items-center justify-between border-b pb-2 border-neutral-200">
                  <h1 className="font-semibold text-textBlack">Order items</h1>
                </div>
                <div className="h-[50vh] overflow-y-auto">
                  {formik.values.OrderDetails?.map(
                    (item: any, index: number) => (
                      <div
                        key={index}
                        // className="grid grid-cols-2 gap-3 items-enlg:grid-cols-4"
                      >
                        <div className="flex space-x-2 my-2">
                          <h1 className="font-semibold text-textBlack">
                            Product Name:
                          </h1>
                          <span className="text-textBlack break-all">
                            {
                              GetProducts?.Data?.find(
                                (product: any) =>
                                  product.ProductID ===
                                  formik.values.OrderDetails[index].ProductID,
                              )?.ProductName
                            }
                          </span>
                        </div>
                        <div className="border-2 p-2 space-y-2">
                          {/* Quantity */}
                          <div className=" grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                            <FormInput
                              label="Quantity"
                              labelClassName="font-normal"
                              required
                              placeholder="Quantity"
                              inputClass="py-1.5 px-2 w-full"
                              value={item.QuantityReceived}
                              onChange={(e) =>
                                formik.setFieldValue(
                                  `OrderDetails.[${index}].QuantityReceived`,
                                  Number(e.target.value),
                                )
                              }
                              error={getArrayFieldError(
                                formik,
                                "OrderDetails",
                                index,
                                "QuantityReceived",
                              )}
                            />
                            <FormInput
                              label="Cost"
                              labelClassName="font-normal"
                              required
                              placeholder="Cost"
                              inputClass="py-1.5 px-2"
                              value={item.UnitCost}
                              onChange={(e) =>
                                formik.setFieldValue(
                                  `OrderDetails.[${index}].UnitCost`,
                                  e.target.value,
                                )
                              }
                              error={getArrayFieldError(
                                formik,
                                "OrderDetails",
                                index,
                                "UnitCost",
                              )}
                            />
                            <CustomSelect
                              value={item.MarginType ?? ""}
                              options={MarginType}
                              onChange={(e) => {
                                formik.setFieldValue(
                                  `OrderDetails.[${index}].MarginType`,
                                  e,
                                );
                              }}
                              labelClassName="!font-medium"
                              innerClassName="w-full"
                              label="Margin Type"
                              placeholder="Select Type"
                              required
                              error={getArrayFieldError(
                                formik,
                                "OrderDetails",
                                index,
                                "MarginType",
                              )}
                            />
                            <FormInput
                              label="Margin"
                              labelClassName="font-normal"
                              required
                              placeholder="Margin"
                              inputClass="py-1.5 px-2"
                              value={item.MarginValue}
                              onChange={(e) =>
                                formik.setFieldValue(
                                  `OrderDetails.[${index}].MarginValue`,
                                  Number(e.target.value),
                                )
                              }
                              error={getArrayFieldError(
                                formik,
                                "OrderDetails",
                                index,
                                "MarginValue",
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
              <div className="flex space-x-2 border-t pt-4 font-semibold justify-end">
                <h1>Total amount:</h1>
                <p>{totalAmount ?? 0} PKR/-</p>
              </div>
            </Form>
          </FormikProvider>
        }
        footer={
          <DrawerFooter className="flex flex-row gap-2 px-4">
            <Button
              type="submit"
              className="p-2 w-1/2"
              //   loading={isCreating || isUpdating}
              //   disabled={isCreating || isUpdating}
              form={"purchaseOrder"}
            >
              Submit
            </Button>
            <Button
              className="p-2 w-1/2"
              onClick={() => navigate(-1)}
              type="button"
            >
              Cancel
            </Button>
          </DrawerFooter>
        }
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

export default ReceivePurchaseOrder;
